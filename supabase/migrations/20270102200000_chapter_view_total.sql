-- A chapter's total reads, shown beside its reading time: each reader once per day. Only the
-- sum is readable; the daily rows and visitor codes stay private.
create or replace function public.chapter_view_count(p_course text, p_lesson text)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(visitors), 0)
  from public.chapter_view_totals
  where course_slug = p_course and lesson_slug = p_lesson;
$$;

revoke all on function public.chapter_view_count(text, text) from public;
grant execute on function public.chapter_view_count(text, text) to anon;
