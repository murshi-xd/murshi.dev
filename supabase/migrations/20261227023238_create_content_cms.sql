-- Murshi.dev content CMS foundation
-- Public reads are restricted to published records. Editing remains dashboard-only
-- until an authenticated authoring workflow is implemented.

create type public.content_type as enum (
  'article', 'learning_path', 'course', 'lesson', 'project', 'resource', 'profile'
);

create type public.content_status as enum (
  'planned', 'draft', 'review', 'published', 'archived', 'in_development'
);

create type public.content_relation_type as enum (
  'contains', 'related', 'recommends'
);

create table public.content_entries (
  id uuid primary key default gen_random_uuid(),
  content_type public.content_type not null,
  slug text not null,
  title text not null,
  summary text,
  description text,
  status public.content_status not null default 'draft',
  parent_id uuid references public.content_entries(id) on delete restrict,
  content jsonb not null default '{}'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_entries_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint content_entries_title_nonempty check (length(btrim(title)) > 0),
  constraint content_entries_content_object check (jsonb_typeof(content) = 'object'),
  constraint content_entries_seo_object check (jsonb_typeof(seo) = 'object'),
  constraint content_entries_not_own_parent check (parent_id is null or parent_id <> id)
);

create unique index content_entries_root_slug_uidx
  on public.content_entries (content_type, slug)
  where parent_id is null;

create unique index content_entries_child_slug_uidx
  on public.content_entries (content_type, parent_id, slug)
  where parent_id is not null;

create index content_entries_public_listing_idx
  on public.content_entries (content_type, status, published_at desc, sort_order);

create index content_entries_parent_idx
  on public.content_entries (parent_id, sort_order);

create index content_entries_tags_idx
  on public.content_entries using gin (tags);

create table public.content_relations (
  id uuid primary key default gen_random_uuid(),
  source_entry_id uuid not null references public.content_entries(id) on delete cascade,
  target_entry_id uuid not null references public.content_entries(id) on delete cascade,
  relation_type public.content_relation_type not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint content_relations_no_self_link check (source_entry_id <> target_entry_id),
  constraint content_relations_unique unique (source_entry_id, target_entry_id, relation_type)
);

create index content_relations_source_idx
  on public.content_relations (source_entry_id, relation_type, sort_order);

create index content_relations_target_idx
  on public.content_relations (target_entry_id, relation_type);

create table public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.content_entries(id) on delete cascade,
  revision_number integer not null check (revision_number > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  actor text not null default current_user,
  created_at timestamptz not null default now(),
  constraint content_revisions_entry_version_unique unique (entry_id, revision_number)
);

create index content_revisions_entry_idx
  on public.content_revisions (entry_id, revision_number desc);

alter table public.content_entries enable row level security;
alter table public.content_relations enable row level security;
alter table public.content_revisions enable row level security;

create policy "Published content is publicly readable"
  on public.content_entries
  for select
  to anon, authenticated
  using (status = 'published');

create policy "Published content relationships are publicly readable"
  on public.content_relations
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.content_entries source_entry
      where source_entry.id = source_entry_id and source_entry.status = 'published'
    )
    and exists (
      select 1 from public.content_entries target_entry
      where target_entry.id = target_entry_id and target_entry.status = 'published'
    )
  );

revoke all on public.content_entries from anon, authenticated;
revoke all on public.content_relations from anon, authenticated;
revoke all on public.content_revisions from anon, authenticated;

grant select on public.content_entries to anon, authenticated;
grant select on public.content_relations to anon, authenticated;

comment on table public.content_entries is
  'CMS records for articles, learning paths, courses, lessons, projects, resources and profile content. Structured type-specific fields are stored in content JSONB and validated by the application.';
comment on column public.content_entries.parent_id is
  'Optional hierarchy: lessons reference their course; other relationships belong in content_relations.';
comment on column public.content_entries.content is
  'Type-specific structured content. Article and lesson block arrays, course modules, project case studies, resource details and profile sections are stored here.';
comment on table public.content_relations is
  'Explicit links between CMS records such as learning-path-to-course, related articles and recommended resources.';
comment on table public.content_revisions is
  'Private content snapshots for editorial history. Public roles have no access.';
