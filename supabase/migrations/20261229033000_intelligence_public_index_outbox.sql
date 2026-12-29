-- Durable, content-pointer-only outbox for the public Intelligence index.
-- No CMS body, PII, prompts, embeddings or vector metadata is stored here.
-- The worker re-fetches current records through the published CMS read boundary.

create schema if not exists private;

-- A non-login permission group for the long-running indexer. Create a managed
-- login role separately and grant it membership; do not store DB passwords here.
do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_roles where rolname = 'murshi_ai_indexer'
  ) then
    create role murshi_ai_indexer
      nologin nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
  else
    alter role murshi_ai_indexer
      nologin nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
  end if;
end
$$;

revoke all on schema private from public;
revoke all on schema private from anon, authenticated;
grant usage on schema private to service_role, murshi_ai_indexer;

create table private.ai_index_jobs (
  id uuid primary key default gen_random_uuid(),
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

-- Coalesce multiple rapid edits into one pending pointer per source record.
-- The worker re-fetches the current published row, so no content hash is required.
create unique index ai_index_jobs_one_pending_per_source_idx
  on private.ai_index_jobs (source_entry_id)
  where status = 'pending';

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

create index ai_index_state_expired_lease_idx
  on private.ai_index_state (lease_expires_at)
  where lease_token is not null;

alter table private.ai_index_jobs enable row level security;
alter table private.ai_index_state enable row level security;

create policy "Indexer can manage outbox jobs"
  on private.ai_index_jobs
  for all
  to murshi_ai_indexer
  using (true)
  with check (true);

create policy "Indexer can manage index state"
  on private.ai_index_state
  for all
  to murshi_ai_indexer
  using (true)
  with check (true);

-- The CMS trigger runs as the role that changed content. service_role may
-- enqueue pointers but cannot read or claim the queue through these grants.
revoke all on table private.ai_index_jobs from public, anon, authenticated;
revoke all on table private.ai_index_state from public, anon, authenticated;
grant insert on table private.ai_index_jobs to service_role;
grant select, update on table private.ai_index_jobs to murshi_ai_indexer;
grant select, insert, update on table private.ai_index_state to murshi_ai_indexer;

create or replace function private.enqueue_ai_index_change()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, private
as $$
declare
  source_id uuid;
  next_operation text;
  violated_constraint text;
begin
  if tg_op = 'DELETE' then
    source_id := old.id;
    next_operation := 'delete';
  else
    source_id := new.id;
    next_operation := case when new.status::text = 'published' then 'upsert' else 'delete' end;
    if tg_op = 'UPDATE' and to_jsonb(old) is not distinct from to_jsonb(new) then
      return new;
    end if;
  end if;

  -- Use INSERT + a named unique-conflict handler rather than ON CONFLICT:
  -- the trigger's caller only needs INSERT privilege and never needs SELECT on queue rows.
  begin
    insert into private.ai_index_jobs (source_entry_id, operation)
    values (source_id, next_operation);
  exception when unique_violation then
    get stacked diagnostics violated_constraint = constraint_name;
    if violated_constraint is distinct from 'ai_index_jobs_one_pending_per_source_idx' then
      raise;
    end if;
    -- An existing pending pointer will cause the worker to re-fetch current CMS state.
  end;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.enqueue_ai_index_change() from public, anon, authenticated, service_role;

create trigger content_entries_ai_index_outbox
after insert or update or delete on public.content_entries
for each row execute function private.enqueue_ai_index_change();

create or replace function private.claim_ai_index_jobs(
  p_limit integer default 10,
  p_lease_seconds integer default 180
)
returns setof private.ai_index_jobs
language sql
security invoker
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

create or replace function private.renew_ai_index_job_lease(
  p_job_id uuid,
  p_claim_token uuid,
  p_lease_seconds integer default 180
)
returns boolean
language sql
security invoker
set search_path = pg_catalog, private
as $$
  with renewed as (
    update private.ai_index_jobs
    set claimed_at = clock_timestamp()
    where id = p_job_id
      and status = 'processing'
      and claim_token = p_claim_token
      and claimed_at > clock_timestamp()
        - make_interval(secs => greatest(30, least(coalesce(p_lease_seconds, 180), 3600)))
    returning id
  )
  select exists(select 1 from renewed);
$$;

create or replace function private.complete_ai_index_job(
  p_job_id uuid,
  p_claim_token uuid,
  p_lease_seconds integer default 180
)
returns boolean
language sql
security invoker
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
      and claimed_at > clock_timestamp()
        - make_interval(secs => greatest(30, least(coalesce(p_lease_seconds, 180), 3600)))
    returning id
  )
  select exists(select 1 from completed);
$$;

create or replace function private.retry_ai_index_job(
  p_job_id uuid,
  p_claim_token uuid,
  p_error_code text,
  p_retry_delay_seconds integer default 30,
  p_max_attempts integer default 8,
  p_lease_seconds integer default 180
)
returns text
language sql
security invoker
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
      and claimed_at > clock_timestamp()
        - make_interval(secs => greatest(30, least(coalesce(p_lease_seconds, 180), 3600)))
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
security invoker
set search_path = pg_catalog, private
as $$
begin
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
security invoker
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
security invoker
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
security invoker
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

revoke all on function private.claim_ai_index_jobs(integer, integer) from public, anon, authenticated, service_role;
revoke all on function private.renew_ai_index_job_lease(uuid, uuid, integer) from public, anon, authenticated, service_role;
revoke all on function private.complete_ai_index_job(uuid, uuid, integer) from public, anon, authenticated, service_role;
revoke all on function private.retry_ai_index_job(uuid, uuid, text, integer, integer, integer) from public, anon, authenticated, service_role;
revoke all on function private.acquire_ai_index_lease(uuid, uuid, integer) from public, anon, authenticated, service_role;
revoke all on function private.renew_ai_index_lease(uuid, uuid, integer) from public, anon, authenticated, service_role;
revoke all on function private.release_ai_index_lease(uuid, uuid) from public, anon, authenticated, service_role;
revoke all on function private.save_ai_index_state(uuid, uuid, text, text, text[]) from public, anon, authenticated, service_role;

grant execute on function private.claim_ai_index_jobs(integer, integer) to murshi_ai_indexer;
grant execute on function private.renew_ai_index_job_lease(uuid, uuid, integer) to murshi_ai_indexer;
grant execute on function private.complete_ai_index_job(uuid, uuid, integer) to murshi_ai_indexer;
grant execute on function private.retry_ai_index_job(uuid, uuid, text, integer, integer, integer) to murshi_ai_indexer;
grant execute on function private.acquire_ai_index_lease(uuid, uuid, integer) to murshi_ai_indexer;
grant execute on function private.renew_ai_index_lease(uuid, uuid, integer) to murshi_ai_indexer;
grant execute on function private.release_ai_index_lease(uuid, uuid) to murshi_ai_indexer;
grant execute on function private.save_ai_index_state(uuid, uuid, text, text, text[]) to murshi_ai_indexer;

-- Backfill only currently published rows. The worker re-fetches them before indexing.
insert into private.ai_index_jobs (source_entry_id, operation)
select entry.id, 'upsert'
from public.content_entries entry
where entry.status::text = 'published'
on conflict (source_entry_id) where status = 'pending' do nothing;

comment on role murshi_ai_indexer is
  'NOLOGIN least-privilege role for the Murshi.dev public-content indexing worker.';
comment on table private.ai_index_jobs is
  'Private pointer-only outbox for published CMS indexing. No content bodies or visitor text.';
comment on table private.ai_index_state is
  'Private index lifecycle state. Stores versions, vector IDs and short-lived source leases; never source text or embeddings.';
