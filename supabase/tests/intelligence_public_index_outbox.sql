-- Disposable PostgreSQL smoke test for the public index outbox migration.
-- The workflow applies this script only to its ephemeral postgres:17 service.

begin;

set role service_role;
insert into public.content_entries (id, status)
values ('47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e', 'published');
reset role;

do $$
begin
  if (
    select count(*)
    from private.ai_index_jobs
    where source_entry_id = '47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e'
      and operation = 'upsert'
      and status = 'pending'
  ) <> 1 then
    raise exception 'CMS trigger did not enqueue exactly one pointer-only event';
  end if;
end
$$;

set role murshi_ai_indexer;
do $$
declare
  job_id uuid;
  job_token uuid;
  source_id constant uuid := '47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e';
  source_token uuid := gen_random_uuid();
  competing_token uuid := gen_random_uuid();
begin
  select id, claim_token
  into job_id, job_token
  from private.claim_ai_index_jobs(10, 60);

  if job_id is null or job_token is null then
    raise exception 'Indexer role could not claim a queue event';
  end if;

  if not private.renew_ai_index_job_lease(job_id, job_token, 60) then
    raise exception 'Active queue lease could not be renewed';
  end if;

  if not private.complete_ai_index_job(job_id, job_token, 60) then
    raise exception 'Active queue lease could not complete';
  end if;

  if not private.acquire_ai_index_lease(source_id, source_token, 60) then
    raise exception 'First source lease acquisition failed';
  end if;

  if private.acquire_ai_index_lease(source_id, competing_token, 60) then
    raise exception 'A concurrent worker acquired an already-held source lease';
  end if;

  if private.save_ai_index_state(
    source_id,
    source_token,
    repeat('a', 64),
    'indexed',
    array['vector-a', 'vector-b']
  ) is not true then
    raise exception 'The active source lease could not persist index state';
  end if;

  if private.save_ai_index_state(
    source_id,
    competing_token,
    repeat('b', 64),
    'indexed',
    array['stale-vector']
  ) then
    raise exception 'A stale source lease persisted index state';
  end if;

  if not private.release_ai_index_lease(source_id, source_token) then
    raise exception 'Source lease release failed';
  end if;
end
$$;
reset role;

-- A later CMS change creates one pending job after the prior event was completed.
-- The trigger coalesces multiple rapid edits to that pending pointer.
set role service_role;
update public.content_entries
set status = 'draft'
where id = '47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e';
update public.content_entries
set status = 'published'
where id = '47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e';
reset role;

do $$
begin
  if (
    select count(*)
    from private.ai_index_jobs
    where source_entry_id = '47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e'
      and status = 'pending'
  ) <> 1 then
    raise exception 'Rapid CMS edits were not coalesced into one pending event';
  end if;
end
$$;

set role murshi_ai_indexer;
do $$
declare
  job_id uuid;
  job_token uuid;
  retry_status text;
begin
  select id, claim_token
  into job_id, job_token
  from private.claim_ai_index_jobs(10, 60);

  if job_id is null or job_token is null then
    raise exception 'Indexer role could not claim the subsequent source event';
  end if;

  retry_status := private.retry_ai_index_job(
    job_id,
    job_token,
    'TEST_RETRY',
    1,
    1,
    60
  );
  if retry_status <> 'dead_letter' then
    raise exception 'Exhausted retry did not enter the dead-letter state';
  end if;
end
$$;
reset role;

do $$
begin
  if has_table_privilege('anon', 'private.ai_index_jobs', 'SELECT') then
    raise exception 'anon role unexpectedly has outbox SELECT';
  end if;
  if has_table_privilege('authenticated', 'private.ai_index_jobs', 'SELECT') then
    raise exception 'authenticated role unexpectedly has outbox SELECT';
  end if;
  if has_table_privilege('service_role', 'private.ai_index_jobs', 'SELECT') then
    raise exception 'service_role unexpectedly has outbox SELECT';
  end if;
  if has_function_privilege(
    'service_role',
    'private.claim_ai_index_jobs(integer,integer)',
    'EXECUTE'
  ) then
    raise exception 'service_role unexpectedly has queue claim execution';
  end if;
  if not has_function_privilege(
    'murshi_ai_indexer',
    'private.claim_ai_index_jobs(integer,integer)',
    'EXECUTE'
  ) then
    raise exception 'indexer role is missing queue claim execution';
  end if;
  if has_table_privilege('murshi_ai_indexer', 'private.ai_index_state', 'DELETE') then
    raise exception 'indexer role unexpectedly has direct index-state DELETE';
  end if;
end
$$;

rollback;
