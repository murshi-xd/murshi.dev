-- Record curriculum schema changes that exist in production but were never captured in a migration.
-- Safe to re-run: this makes no changes where the schema already matches.

alter table public.curriculum_sources
  alter column source_version set default 'uploaded-2026-12-29';

alter table public.curriculum_supporting_items
  add column if not exists created_at timestamptz not null default now();

create index if not exists curriculum_supporting_items_lookup_idx
  on public.curriculum_supporting_items(course_id,phase_id,module_id,sequence_order);
