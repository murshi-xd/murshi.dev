drop policy "Published content is publicly readable" on public.content_entries;
create policy "Public content and course outlines are readable"
  on public.content_entries
  for select
  to anon, authenticated
  using (
    status = 'published'
    or (content_type = 'course' and status = 'in_development')
  );

drop policy "Published content relationships are publicly readable" on public.content_relations;
create policy "Public content relationships are readable"
  on public.content_relations
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.content_entries source_entry
      where source_entry.id = source_entry_id
        and (
          source_entry.status = 'published'
          or (source_entry.content_type = 'course' and source_entry.status = 'in_development')
        )
    )
    and exists (
      select 1 from public.content_entries target_entry
      where target_entry.id = target_entry_id
        and (
          target_entry.status = 'published'
          or (target_entry.content_type = 'course' and target_entry.status = 'in_development')
        )
    )
  );

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.touch_content_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.touch_content_updated_at() from public, anon, authenticated;

create trigger content_entries_touch_updated_at
before update on public.content_entries
for each row execute function private.touch_content_updated_at();
