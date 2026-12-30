-- Supporting items and source mappings can point to a course, phase, module or chapter.
alter table public.curriculum_supporting_items
  drop constraint curriculum_supporting_items_target_check,
  add constraint curriculum_supporting_items_target_check check (
    (module_id is null or phase_id is not null)
    and (chapter_id is null or (module_id is not null and phase_id is not null))
  );

alter table public.curriculum_mappings
  drop constraint curriculum_mappings_target_check,
  add constraint curriculum_mappings_target_check check (
    (target_module_id is null or target_phase_id is not null)
    and (target_chapter_id is null or (target_module_id is not null and target_phase_id is not null))
  );
