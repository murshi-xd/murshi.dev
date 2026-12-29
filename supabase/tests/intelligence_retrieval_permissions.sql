-- Disposable PostgreSQL permissions smoke test; run after the retrieval role migration.
begin;

set role murshi_ai_indexer;
insert into private.ai_index_state (
  source_entry_id, source_version, status
)
values (
  '9ce50a80-1a23-4434-97b5-b7f9e0bf14a1',
  repeat('c', 64),
  'indexed'
);
reset role;

set role murshi_ai_retriever;
do $$
declare
  visible_count integer;
begin
  select count(*) into visible_count
  from private.ai_index_state
  where source_entry_id = '9ce50a80-1a23-4434-97b5-b7f9e0bf14a1';

  if visible_count <> 1 then
    raise exception 'Read-only retriever cannot see the active index version';
  end if;
end
$$;
reset role;

do $$
begin
  if has_table_privilege('murshi_ai_retriever', 'private.ai_index_jobs', 'SELECT') then
    raise exception 'Retriever unexpectedly has queue SELECT access';
  end if;
  if has_table_privilege('murshi_ai_retriever', 'private.ai_index_state', 'UPDATE') then
    raise exception 'Retriever unexpectedly has index-state UPDATE access';
  end if;
  if has_table_privilege('murshi_ai_retriever', 'private.ai_index_state', 'DELETE') then
    raise exception 'Retriever unexpectedly has index-state DELETE access';
  end if;
  if has_column_privilege(
    'murshi_ai_retriever', 'private.ai_index_state', 'vector_ids', 'SELECT'
  ) then
    raise exception 'Retriever unexpectedly has vector ID access';
  end if;
  if not has_column_privilege(
    'murshi_ai_retriever', 'private.ai_index_state', 'source_version', 'SELECT'
  ) then
    raise exception 'Retriever is missing source version read access';
  end if;
end
$$;

rollback;
