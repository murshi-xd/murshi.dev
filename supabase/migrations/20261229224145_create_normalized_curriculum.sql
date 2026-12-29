-- Normalized, source-preserving curriculum model.
-- Original documents and source items are private; public users can only read active outlines.
create type public.curriculum_course_status as enum ('in_development','published','archived');
create type public.curriculum_chapter_status as enum ('not_started','draft','review','published','archived');
create type public.curriculum_mapping_status as enum ('retained','relocated','shared','expanded','cross_referenced','newly_proposed');
create type public.curriculum_item_kind as enum (
  'phase','module','chapter','topic','project','exercise','interview_question',
  'completion_criterion','reference','appendix','section','checklist_item',
  'capstone','tool_reference','role','specialisation','methodology','assessment','other'
);

create table public.curriculum_sources (
  id uuid primary key default gen_random_uuid(),
  source_key text not null unique,
  title text not null,
  source_filename text not null,
  source_version text not null default 'uploaded',
  source_kind text not null default 'original',
  original_text text not null,
  line_count integer not null check (line_count > 0),
  byte_length integer not null check (byte_length > 0),
  content_md5 text not null,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  imported_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.curriculum_source_items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.curriculum_sources(id) on delete cascade,
  parent_id uuid references public.curriculum_source_items(id) on delete cascade,
  item_key text not null,
  item_kind public.curriculum_item_kind not null,
  source_order integer not null default 0,
  source_locator text not null,
  title text,
  exact_text text not null,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(),
  constraint curriculum_source_items_source_key_unique unique(source_id,item_key)
);
create index curriculum_source_items_parent_idx on public.curriculum_source_items(parent_id,source_order);
create index curriculum_source_items_kind_idx on public.curriculum_source_items(source_id,item_kind,source_order);

create table public.curriculum_courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  summary text not null,
  level text not null,
  status public.curriculum_course_status not null default 'in_development',
  sort_order integer not null default 0,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.curriculum_phases (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.curriculum_courses(id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sequence_order integer not null,
  source_label text,
  title text not null,
  summary text not null default '',
  status public.curriculum_chapter_status not null default 'not_started',
  source_item_id uuid references public.curriculum_source_items(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(course_id,slug),
  unique(course_id,sequence_order)
);
create index curriculum_phases_course_idx on public.curriculum_phases(course_id,sequence_order);

create table public.curriculum_modules (
  id uuid primary key default gen_random_uuid(),
  phase_id uuid not null references public.curriculum_phases(id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sequence_order integer not null,
  source_label text,
  title text not null,
  summary text not null default '',
  status public.curriculum_chapter_status not null default 'not_started',
  source_item_id uuid references public.curriculum_source_items(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(phase_id,slug),
  unique(phase_id,sequence_order)
);
create index curriculum_modules_phase_idx on public.curriculum_modules(phase_id,sequence_order);

create table public.curriculum_chapters (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.curriculum_modules(id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sequence_order integer not null,
  source_label text,
  title text not null,
  summary text not null default '',
  status public.curriculum_chapter_status not null default 'not_started',
  lesson_content jsonb not null default '{}'::jsonb check (jsonb_typeof(lesson_content)='object'),
  source_item_id uuid references public.curriculum_source_items(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(module_id,slug),
  unique(module_id,sequence_order)
);
create index curriculum_chapters_module_idx on public.curriculum_chapters(module_id,sequence_order);

create table public.curriculum_supporting_items (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.curriculum_courses(id) on delete cascade,
  phase_id uuid references public.curriculum_phases(id) on delete cascade,
  module_id uuid references public.curriculum_modules(id) on delete cascade,
  chapter_id uuid references public.curriculum_chapters(id) on delete cascade,
  source_item_id uuid references public.curriculum_source_items(id) on delete set null,
  item_kind public.curriculum_item_kind not null,
  title text not null,
  exact_text text not null,
  sequence_order integer not null default 0,
  constraint curriculum_supporting_items_target_check check (
    (phase_id is not null)::integer + (module_id is not null)::integer + (chapter_id is not null)::integer <= 1
  )
);

create table public.curriculum_mappings (
  id uuid primary key default gen_random_uuid(),
  source_item_id uuid not null references public.curriculum_source_items(id) on delete cascade,
  target_course_id uuid not null references public.curriculum_courses(id) on delete cascade,
  target_phase_id uuid references public.curriculum_phases(id) on delete set null,
  target_module_id uuid references public.curriculum_modules(id) on delete set null,
  target_chapter_id uuid references public.curriculum_chapters(id) on delete set null,
  mapping_status public.curriculum_mapping_status not null,
  mapping_note text not null default '',
  created_at timestamptz not null default now(),
  constraint curriculum_mappings_target_check check (
    (target_phase_id is not null)::integer + (target_module_id is not null)::integer + (target_chapter_id is not null)::integer <= 1
  ),
  constraint curriculum_mappings_unique unique(source_item_id,target_course_id,target_phase_id,target_module_id,target_chapter_id)
);
create index curriculum_mappings_source_idx on public.curriculum_mappings(source_item_id);
create index curriculum_mappings_course_idx on public.curriculum_mappings(target_course_id);

alter table public.curriculum_sources enable row level security;
alter table public.curriculum_source_items enable row level security;
alter table public.curriculum_courses enable row level security;
alter table public.curriculum_phases enable row level security;
alter table public.curriculum_modules enable row level security;
alter table public.curriculum_chapters enable row level security;
alter table public.curriculum_supporting_items enable row level security;
alter table public.curriculum_mappings enable row level security;

revoke all on public.curriculum_sources,public.curriculum_source_items,public.curriculum_mappings from anon,authenticated;
revoke all on public.curriculum_courses,public.curriculum_phases,public.curriculum_modules,public.curriculum_chapters,public.curriculum_supporting_items from anon,authenticated;

grant select on public.curriculum_courses,public.curriculum_phases,public.curriculum_modules,public.curriculum_chapters,public.curriculum_supporting_items to anon,authenticated;

create policy "Public can read active curriculum courses"
on public.curriculum_courses for select to anon,authenticated
using (status in ('in_development','published'));

create policy "Public can read active curriculum phases"
on public.curriculum_phases for select to anon,authenticated
using (exists (select 1 from public.curriculum_courses c where c.id=course_id and c.status in ('in_development','published')));

create policy "Public can read active curriculum modules"
on public.curriculum_modules for select to anon,authenticated
using (exists (select 1 from public.curriculum_phases p join public.curriculum_courses c on c.id=p.course_id where p.id=phase_id and c.status in ('in_development','published')));

create policy "Public can read active curriculum chapters"
on public.curriculum_chapters for select to anon,authenticated
using (exists (select 1 from public.curriculum_modules m join public.curriculum_phases p on p.id=m.phase_id join public.curriculum_courses c on c.id=p.course_id where m.id=module_id and c.status in ('in_development','published')));

create policy "Public can read active curriculum support"
on public.curriculum_supporting_items for select to anon,authenticated
using (exists (select 1 from public.curriculum_courses c where c.id=course_id and c.status in ('in_development','published')));

comment on table public.curriculum_sources is 'Immutable original curriculum source documents imported verbatim; not publicly exposed.';
comment on table public.curriculum_source_items is 'Hierarchical source inventory retaining exact source text and source locations.';
comment on table public.curriculum_courses is 'Four canonical Murshi.dev learning courses.';
comment on table public.curriculum_phases is 'Independently editable course phases.';
comment on table public.curriculum_modules is 'Independently editable modules within a course phase.';
comment on table public.curriculum_chapters is 'Independently editable chapter/lesson outline rows. Lesson body content starts empty and is authored progressively.';
comment on table public.curriculum_supporting_items is 'Original projects, exercises, practice, interview, completion, reference, checklist and appendix material.';
comment on table public.curriculum_mappings is 'Auditable item-level mapping from original sources to canonical course destinations.';
