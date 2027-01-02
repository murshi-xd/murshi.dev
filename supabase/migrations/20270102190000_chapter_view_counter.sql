-- Daily views and unique visitors for each chapter, without storing anyone's IP address.
-- Nothing here is readable or writable through the public API: the only way in is the function
-- below, and it accepts a call only from a server that knows the counter's secret.

create table public.chapter_view_totals (
  day date not null,
  course_slug text not null,
  lesson_slug text not null,
  views integer not null default 0,
  visitors integer not null default 0,
  primary key (day, course_slug, lesson_slug)
);

-- Today's scrambled visitor codes, kept only to tell a new visitor from a returning one.
create table public.chapter_view_visitors (
  day date not null,
  course_slug text not null,
  lesson_slug text not null,
  visitor text not null,
  hits integer not null default 1,
  primary key (day, course_slug, lesson_slug, visitor)
);

alter table public.chapter_view_totals enable row level security;
alter table public.chapter_view_visitors enable row level security;
revoke all on public.chapter_view_totals, public.chapter_view_visitors from anon, authenticated;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- One row: the SHA-256 of VIEW_COUNTER_SECRET. It is added by hand for each database.
create table private.view_counter_key (
  key_hash text primary key check (key_hash ~ '^[0-9a-f]{64}$')
);

create function public.record_chapter_view(
  p_key text,
  p_course text,
  p_lesson text,
  p_visitor text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_hits integer;
begin
  if not exists (
    select 1 from private.view_counter_key
    where key_hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')
  ) then
    raise insufficient_privilege;
  end if;

  if p_course !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or p_lesson !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or p_visitor !~ '^[0-9a-f]{64}$'
  then
    raise invalid_parameter_value;
  end if;

  delete from public.chapter_view_visitors where day < v_today;

  insert into public.chapter_view_visitors as seen (day, course_slug, lesson_slug, visitor)
  values (v_today, p_course, p_lesson, p_visitor)
  on conflict (day, course_slug, lesson_slug, visitor) do update set hits = seen.hits + 1
  returning seen.hits into v_hits;

  -- One visitor cannot add more than twenty views of a chapter in a day.
  if v_hits > 20 then
    return;
  end if;

  insert into public.chapter_view_totals as total (day, course_slug, lesson_slug, views, visitors)
  values (v_today, p_course, p_lesson, 1, case when v_hits = 1 then 1 else 0 end)
  on conflict (day, course_slug, lesson_slug) do update
  set views = total.views + 1,
      visitors = total.visitors + excluded.visitors;
end;
$$;

revoke all on function public.record_chapter_view(text, text, text, text) from public;
grant execute on function public.record_chapter_view(text, text, text, text) to anon;
