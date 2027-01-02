# Curriculum data model

## Source of truth

The curriculum is stored in the normalized `curriculum_*` tables in Supabase. The two uploaded programme files are retained verbatim in `curriculum_sources.original_text`. Their outline items are separately indexed in `curriculum_source_items`, with parent-child links, source line locators, item kinds and exact text. The source tables are private and are not exposed to public readers.

The four public course outlines are independent records rather than JSON embedded in a legacy `content_entries` row.

## Canonical courses

| Course | Phases | Modules | Chapter outlines |
| --- | ---: | ---: | ---: |
| AI-Assisted Software Engineering | 15 | 0 | 0 |
| AI Engineering | 11 | 61 | 684 |
| System Design & Architecture | 13 | 71 | 881 |
| Cloud & Production Engineering | 5 | 25 | 312 |
| **Total** | **44** | **157** | **1,877** |

AI-Assisted Software Engineering has a newly proposed 15-phase outline. Its module and chapter structures are intentionally not pre-authored; we will add them as that course is developed.

## Original sources and preservation

### Complete AI Engineering & Architecture Master Programme

- 14 source phases.
- 84 source modules.
- 980 numbered lesson/chapter subjects.
- 13 practical project entries.
- 9 programme appendices, including the capstone, tools, professional roles, specialisation tracks, teaching method, assessment/mastery framework, learning duration and readiness material.

### Complete System Design Learning Roadmap — Senior Interviews

- 12 source phases.
- 68 numbered source sections.
- 33 system-design interview problem designs.
- The original practice exercises, interview questions, completion criteria, mock-interview material, cross-cutting topic groups, recommended learning sequence, mastery guidance, learning tracker and final readiness checklist are retained as source items.

The source-item inventory contains 2,425 items in total: 1,101 from the AI Engineering source, 1,308 from the System Design source and 16 entries in the separately labelled AI-Assisted programme outline. Every source item currently has at least one row in `curriculum_mappings`. Mapping states distinguish `retained`, `relocated`, `shared`, `cross_referenced` and `newly_proposed`.

## Table responsibilities

| Table | Responsibility |
| --- | --- |
| `curriculum_sources` | Verbatim source files, filenames, source version, line count, byte length, checksum and import metadata. |
| `curriculum_source_items` | Hierarchical item-by-item source inventory, with exact text and source location. |
| `curriculum_courses` | The four canonical course records and their lifecycle state. |
| `curriculum_phases` | Independently editable course phases. |
| `curriculum_modules` | Independently editable modules within phases. |
| `curriculum_chapters` | Independently editable chapter/lesson outline rows. |
| `curriculum_supporting_items` | Projects, exercises, interview prompts, completion criteria, checklists, appendices and other supporting material. |
| `curriculum_mappings` | Traceable source-to-destination mapping and the reason/status for each mapping. |

The `source_item_id` fields connect curriculum rows back to their original source item. The source mapping table records additional cross-course links without requiring duplicate lesson content.

## Editorial presentation and provenance

Learner-facing wording can be improved without changing the imported curriculum:

- `curriculum_phases.metadata.display_title`, `curriculum_modules.metadata.display_title` and `curriculum_chapters.metadata.display_title` hold optional display-title overrides.
- `curriculum_courses.metadata.display_summary` holds the learner-facing course description.
- The original `title`, `summary`, `source_label`, `source_item_id`, source documents, exact source-item text and mapping records remain intact.
- The public course reader uses a display override when present and falls back to the imported title when it is absent.
- Source locator labels are retained in Supabase for provenance and editorial audits, but are not selected into the public course response or shown to learners.

For a wording correction, update only the corresponding `metadata` key. Do not edit `curriculum_sources.original_text` or `curriculum_source_items.exact_text` to improve presentation. This keeps original wording auditable while allowing the course interface to use clear, consistent language.

The editorial pass reviewed all 2,078 phase, module and chapter titles. Automated checks found no repeated adjacent words or leading/trailing whitespace in the learner-facing titles; the malformed Module 75 “Lesson” suffix is corrected by a display override, and the duplicated senior-level phrasing between a phase and its child module has been removed from the displayed wording. Course-card names and descriptions are standardised, and British English is used (for example, “judgement” and “modelling”). No curriculum items are removed or combined.

## Content authoring rule

All 1,877 current chapter rows are set to `not_started` and have an empty `lesson_content` object. The curriculum import has added titles and structure only. It has not generated lesson explanations, examples, diagrams, code, exercises or other lesson body content.

Author a lesson progressively when it is reached. Keep an unfinished chapter in `not_started` or `draft`. Only change it to `published` once its lesson payload is complete and has passed review.

For a published chapter, `lesson_content` should contain the lesson fields expected by the website lesson schema:

- `durationMinutes`
- `outcomes`
- `blocks`
- `sources`
- optional `publishedAt`

The chapter's title, summary, slug, ordering and status are separate editable columns. The application reads only chapters whose status is `published` as public lessons.

A published chapter must also have a `summary`; the production build fails if a published lesson is incomplete. Chapter slugs are unique only within a module, but lesson addresses contain only the course and chapter. Before publishing, make sure no other chapter in the course has the same slug, or only the first one in course order can be opened. One clash exists today: `topic-01-fanout-on-write-versus-fanout-on-read` in two System Design & Architecture modules.

## Editing in Supabase

Until an application authoring dashboard is built, use the Supabase Dashboard Table Editor with an owner/editor account:

1. Edit course identity and ordering in `curriculum_courses`.
2. Add or reorder phase rows in `curriculum_phases`.
3. Add or reorder module rows in `curriculum_modules`, keeping each module's `phase_id` correct.
4. Add or reorder chapter rows in `curriculum_chapters`, keeping each chapter's `module_id` correct.
5. Keep the `source_item_id` relation when an item originated in an uploaded source. Set an optional `metadata.display_title` for a learner-facing title correction; do not rewrite the original title or source tables.
6. Add lesson body content only when authoring that specific lesson. Do not mark incomplete content published.

Use the source mapping tables to understand whether an item was retained, moved, shared, cross-referenced or newly proposed. Avoid duplicating a canonical explanation in a second course; link back to its canonical location instead.

## Legacy content handling

The former `AI Engineering Foundations` and `Production-Ready LLM Systems` course records and their ten lesson records are archived in `content_entries`; they are not deleted. The four existing learning paths now point to the canonical slugs in `curriculum_courses`.

The other 31 content entries remain in the original CMS: 3 articles, 4 learning paths, 7 projects, 16 resources and 1 author profile. The existing article, project, resource and profile data model is unchanged.

## Security

Row Level Security is enabled on all curriculum tables. Public roles can read only active course outline data (course, phase, module, chapter and supporting-item tables). Original source documents, source-item inventory and source mapping records are private. Public roles have no write access. Never expose a Supabase service-role key in browser code.
