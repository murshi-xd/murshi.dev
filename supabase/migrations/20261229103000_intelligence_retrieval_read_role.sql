-- Separate read-only principal for request-time freshness validation.
-- The retrieval API must not reuse the indexer's queue or write privileges.

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_roles where rolname = 'murshi_ai_retriever'
  ) then
    create role murshi_ai_retriever
      nologin nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
  else
    alter role murshi_ai_retriever
      nologin nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
  end if;
end
$$;

grant usage on schema private to murshi_ai_retriever;

create policy "Retriever can read active index versions"
  on private.ai_index_state
  for select
  to murshi_ai_retriever
  using (true);

revoke all on table private.ai_index_jobs from murshi_ai_retriever;
revoke all on table private.ai_index_state from murshi_ai_retriever;

-- Column grants intentionally exclude vector_ids and all lease fields.
grant select (source_entry_id, source_version, status, updated_at)
  on table private.ai_index_state
  to murshi_ai_retriever;

comment on role murshi_ai_retriever is
  'NOLOGIN, read-only role for request-time public index freshness checks.';
