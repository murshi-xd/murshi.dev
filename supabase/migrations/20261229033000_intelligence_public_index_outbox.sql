-- Durable, content-pointer-only outbox for the public Intelligence index.
-- No CMS body, PII, prompts, embeddings or vector metadata is stored here.
-- The worker must re-fetch current records through the published CMS read boundary.

create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon, authenticated;
grant usage on schema private to service_role;

create table private.ai_index_jobs (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique check (event_key ~ '^[a-f0-9]{32}$'),
  source_entry_id uuid not null,
  operation text not null check (operation in ('upsert', 'delete')),
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'retry', 'completed', 'dead_letter')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  available_at timestamptz not null default clock_timestamp(),
  claimed_at timestamptz,
  claim_token uuid,
  last_error_code text check (
    last_error_code is null or last_error_code ~ '^[A-Z0-9_]{1,64}$'
  ),
  created_at timestamptz not null default clock_timestamp(),
  completed_at timestamptz,
  constraint ai_index_jobs_claim_consistency check (
    (status = 'processing' and claimed_at is not null and claim_token is not null)
    or (status <> 'processing' and claimed_at is null and claim_token is null)
  )
);

create index ai_index_jobs_ready_idx
  on private.ai_index_jobs (available_at, created_at)
  where status in ('pending', 'retry');

create index ai_index_jobs_expired_lease_idx
  on private.ai_index_jobs (claimed_at)
  where status = 'processing';

create table private.ai_index_state (
  source_entry_id uuid primary key,
  source_version text,
  status text not null check (
    status in ('empty', 'indexed', 'excluded', 'quarantined', 'deleted')
  ),
  vector_ids text[] not null default '{}',
  lease_token uuid,
  lease_expires_at timestamptz,
  updated_at timestamptz not null default clock_timestamp(),
  constraint ai_index_state_version_format check (
    source_version is null or source_version ~ '^[a-f0-9]{64}$'
  ),
  constraint ai_index_state_lease_consistency check (
    (lease_token is null and lease_expires_at is null)
    or (lease_token is not null and lease_expires_at is not null)
  )
);

revoke all on table private.ai_index_jobs from public, anon, authenticated;
revoke all on table private.ai_index_state from public, anon, authenticated;
grant select, insert, update, delete on table private.ai_index_jobs to service_role;
grant select, insert, update, delete on table private.ai_index_state to service_role;

create or replace function private.enqueue_ai_index_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  source_id uuid;
  source_row jsonb;
  next_operation text;
  next_event_key text;
begin
  if tg_op = 'DELETE' then
    source_id := old.id;
    source_row := to_jsonb(old);
    next_operation := 'delete';
  else
    source_id := new.id;
    source_row := to_jsonb(new);
    next_operation := case when new.status::text = 'published' then 'upsert' else 'delete' end;
    if tg_op = 'UPDATE' and to_jsonb(old) is not distinct from to_jsonb(new) then
      return new;
    end if;
  end if;

  -- md5 is only a compact deterministic deduplication key, not an authenticator.
  -- The event row contains only an entry UUID and operation, never source content.
  next_event_key := md5(source_id::text || ':' || source_row::text);

  insert into private.ai_index_jobs (event_key, source_entry_id, operation)
  values (next_event_key, source_id, next_operation)
  on conflict (event_key) do nothing;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.enqueue_ai_index_change() from public, anon, authenticated;

create trigger content_entries_ai_index_outbox
after insert or update or delete on public.content_entries
for each row execute function private.enqueue_ai_index_change();

create or replace function private.claim_ai_index_jobs(
  p_limit integer default 10,
  p_lease_seconds integer default 180
)
returns setof private.ai_index_jobs
language sql
security definer
set search_path = pg_catalog, private
as $$
  with candidates as (
    select id
    from private.ai_index_jobs
    where (
      status in ('pending', 'retry')
      and available_at <= clock_timestamp()
    ) or (
      status = 'processing'
      and claimed_at < clock_timestamp()
        - make_interval(secs => greatest(30, least(coalesce(p_lease_seconds, 180), 3600)))
    )
    order by available_at, created_at
    for update skip locked
    limit greatest(1, least(coalesce(p_limit, 10), 50))
  ),
  claimed as (
    update private.ai_index_jobs jobs
    set status = 'processing',
        attempt_count = jobs.attempt_count + 1,
        claimed_at = clock_timestamp(),
        claim_token = gen_random_uuid()
    from candidates
    where jobs.id = candidates.id
    returning jobs.*
  )
  select * from claimed;
$$;

create or replace function private.complete_ai_index_job(
  p_job_id uuid,
  p_claim_token uuid
)
returns boolean
language sql
security definer
set search_path = pg_catalog, private
as $$
  with completed as (
    update private.ai_index_jobs
    set status = 'completed',
        completed_at = clock_timestamp(),
        claimed_at = null,
        claim_token = null,
        last_error_code = null
    where id = p_job_id
      and status = 'processing'
      and claim_token = p_claim_token
    returning id
  )
  select exists(select 1 from completed);
$$;

create or replace function private.retry_ai_index_job(
  p_job_id uuid,
  p_claim_token uuid,
  p_error_code text,
  p_retry_delay_seconds integer default 30,
  p_max_attempts integer default 8
)
returns text
language sql
security definer
set search_path = pg_catalog, private
as $$
  with updated as (
    update private.ai_index_jobs
    set status = case
          when attempt_count >= greatest(1, least(coalesce(p_max_attempts, 8), 20))
            then 'dead_letter'
          else 'retry'
        end,
        available_at = clock_timestamp()
          + make_interval(secs => greatest(1, least(coalesce(p_retry_delay_seconds, 30), 3600))),
        claimed_at = null,
        claim_token = null,
        last_error_code = case
          when p_error_code ~ '^[A-Z0-9_]{1,64}$' then p_error_code
          else 'INGESTION_FAILED'
        end
    where id = p_job_id
      and status = 'processing'
      and claim_token = p_claim_token
    returning status
  )
  select status from updated;
$$;

-- A source-level lease serialises distinct outbox events for the same CMS entry.
-- The token fences stale workers from committing index state after lease expiry.
create or replace function private.acquire_ai_index_lease(
  p_source_entry_id uuid,
  p_lease_token uuid,
  p_lease_seconds integer default 300
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
begin
  -- Use two SQL statements so a row created by INSERT is visible to UPDATE
  -- under PostgreSQL READ COMMITTED statement snapshots.
  insert into private.ai_index_state (source_entry_id, status)
  values (p_source_entry_id, 'empty')
  on conflict (source_entry_id) do nothing;

  update private.ai_index_state
  set lease_token = p_lease_token,
      lease_expires_at = clock_timestamp()
        + make_interval(secs => greatest(60, least(coalesce(p_lease_seconds, 300), 1800)))
  where source_entry_id = p_source_entry_id
    and (lease_token is null or lease_expires_at <= clock_timestamp());

  return found;
end;
$$;

create or replace function private.renew_ai_index_lease(
  p_source_entry_id uuid,
  p_lease_token uuid,
  p_lease_seconds integer default 300
)
returns boolean
language sql
security definer
set search_path = pg_catalog, private
as $$
  with renewed as (
    update private.ai_index_state
    set lease_expires_at = clock_timestamp()
      + make_interval(secs => greatest(60, least(coalesce(p_lease_seconds, 300), 1800)))
    where source_entry_id = p_source_entry_id
      and lease_token = p_lease_token
      and lease_expires_at > clock_timestamp()
    returning source_entry_id
  )
  select exists(select 1 from renewed);
$$;

create or replace function private.release_ai_index_lease(
  p_source_entry_id uuid,
  p_lease_token uuid
)
returns boolean
language sql
security definer
set search_path = pg_catalog, private
as $$
  with released as (
    update private.ai_index_state
    set lease_token = null,
        lease_expires_at = null
    where source_entry_id = p_source_entry_id
      and lease_token = p_lease_token
    returning source_entry_id
  )
  select exists(select 1 from released);
$$;

create or replace function private.save_ai_index_state(
  p_source_entry_id uuid,
  p_lease_token uuid,
  p_source_version text,
  p_status text,
  p_vector_ids text[]
)
returns boolean
language sql
security definer
set search_path = pg_catalog, private
as $$
  with saved as (
    update private.ai_index_state
    set source_version = p_source_version,
        status = p_status,
        vector_ids = coalesce(p_vector_ids, '{}'),
        updated_at = clock_timestamp()
    where source_entry_id = p_source_entry_id
      and lease_token = p_lease_token
      and lease_expires_at > clock_timestamp()
    returning source_entry_id
  )
  select exists(select 1 from saved);
$$;

revoke all on function private.claim_ai_index_jobs(integer, integer) from public, anon, authenticated;
revoke all on function private.complete_ai_index_job(uuid, uuid) from public, anon, authenticated;
revoke all on function private.retry_ai_index_job(uuid, uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function private.acquire_ai_index_lease(uuid, uuid, integer) from public, anon, authenticated;
revoke all on function private.renew_ai_index_lease(uuid, uuid, integer) from public, anon, authenticated;
revoke all on function private.release_ai_index_lease(uuid, uuid) from public, anon, authenticated;
revoke all on function private.save_ai_index_state(uuid, uuid, text, text, text[]) from public, anon, authenticated;

grant execute on function private.claim_ai_index_jobs(integer, integer) to service_role;
grant execute on function private.complete_ai_index_job(uuid, uuid) to service_role;
grant execute on function private.retry_ai_index_job(uuid, uuid, text, integer, integer) to service_role;
grant execute on function private.acquire_ai_index_lease(uuid, uuid, integer) to service_role;
grant execute on function private.renew_ai_index_lease(uuid, uuid, integer) to service_role;
grant execute on function private.release_ai_index_lease(uuid, uuid) to service_role;
grant execute on function private.save_ai_index_state(uuid, uuid, text, text, text[]) to service_role;

-- Backfill only currently published rows. The worker re-fetches them before indexing.
insert into private.ai_index_jobs (event_key, source_entry_id, operation)
select
  md5('backfill:' || entry.id::text || ':' || entry.updated_at::text),
  entry.id,
  'upsert'
from public.content_entries entry
where entry.status::text = 'published'
on conflict (event_key) do nothing;

comment on table private.ai_index_jobs is
  'Private pointer-only outbox for published CMS indexing. No content bodies or visitor text.';
comment on table private.ai_index_state is
  'Private index lifecycle state. Stores versions, vector IDs and short-lived source leases; never source text or embeddings.';
