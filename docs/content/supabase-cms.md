# Supabase content CMS

## Project

| Environment | Supabase project | Project reference | Used by |
| --- | --- | --- | --- |
| Production | `murshi-dev` | `hjzscuplpuxfdadnzksj` | `murshi.dev` (Vercel Production) |
| Development | `murshi-dev-local` | `pgucnzwaeedirxtfpmjx` | Local development and Vercel Preview |

Despite its name, `murshi-dev` is the **production** project.

- Region: `eu-west-2` (London) for both
- Database: PostgreSQL 17

The CMS foundation creates a content data model, imports the existing structured content, and connects the public Next.js pages through a server-side content adapter. It does not add an admin dashboard, learner accounts, enrolment, or a public write API.

## Tables

### `public.content_entries`

One record per content item. The `content_type` enum currently supports:

- `article`
- `learning_path`
- `course`
- `lesson`
- `project`
- `resource`
- `profile`

Shared columns:

| Column | Purpose |
| --- | --- |
| `slug` | Stable URL identifier; lowercase kebab-case |
| `title` | Public/editorial title |
| `summary` | Short summary used in cards or navigation |
| `description` | Longer description and metadata fallback |
| `status` | `planned`, `draft`, `review`, `published`, `archived`, or `in_development` |
| `parent_id` | Optional hierarchy; lessons should reference their course |
| `content` | Type-specific structured JSON object |
| `seo` | SEO overrides such as title, description, canonical URL and social image |
| `tags` | Search/filter labels |
| `sort_order` | Explicit editorial ordering |
| `published_at` | Publication timestamp |
| `created_at`, `updated_at` | Audit timestamps |

Root slugs are unique per content type. Child slugs are unique within their parent, allowing two courses to use the same lesson slug without colliding.

### `public.content_relations`

Stores explicit relationships such as a learning path containing a course, an article relating to a project, or a page recommending a resource. Use `sort_order` to control display order.

### `public.content_revisions`

Stores JSON snapshots of prior content versions. It is intentionally private. The future authoring service should insert a revision snapshot before an update; automatic snapshots are not yet implemented.

## Structured JSON contracts

The database keeps the shared editorial fields in columns and stores the existing Zod-shaped content payload in `content`. The Next.js content adapter must validate records against the existing TypeScript/Zod models before rendering them.

### Article

`content` contains `answer`, `category`, `sections`, `faqs`, `sources`, and `relatedLinks`.

Article section blocks preserve the current discriminated union: `lead`, `heading`, `paragraph`, `list`, `code`, and `callout`.

### Learning path

`content` contains `icon`, `level`, `audience`, `outcomes`, `topics`, and `courseSlugs`.

### Course

The previous `content_entries` course JSON shape is now legacy-only. The two original course records remain archived for history; new curriculum is stored in normalized tables:

- `curriculum_courses`
- `curriculum_phases`
- `curriculum_modules`
- `curriculum_chapters`
- `curriculum_supporting_items`
- `curriculum_sources`, `curriculum_source_items` and `curriculum_mappings` for provenance and traceability.

See [Curriculum data model](./curriculum-model.md) for the canonical hierarchy, source inventory, mapping rules and editing workflow. The website reads course outlines from the normalized tables. Lesson bodies are stored separately in `curriculum_chapters.lesson_content` and are public only after the chapter is explicitly published.
### Lesson

Set `content_type = 'lesson'` and `parent_id` to the owning course. `content` contains `moduleSlug`, `durationMinutes`, `outcomes`, `blocks`, and `sources`. Lesson blocks support `lead`, `heading`, `paragraph`, `code`, `list`, `callout`, `image`, `diagram`, `chart`, `architecture`, `interactive_diagram`, `process_flow`, `infographic`, `math`, `worked_example`, `knowledge_check`, and `practice`. The visual blocks are validated by the Zod lesson schema before rendering. See [Lesson visuals](./lesson-visuals.md) for the block contracts and media workflow.

### Project

`content` contains optional `context`, `repositoryUrl`, `website` (`label` and `url`, for a project whose code is not public), and `caseStudy`. A case study preserves the existing introduction, challenge, approach, architecture, evidence, limitations and takeaway fields. Do not add performance or business metrics unless independently verified.

### Resource

`content` contains fields such as `publisher`, `category`, `detail`, and `url`. The application should validate URLs before rendering external links.

### Profile

`content` contains the existing professional profile shape: experience, skill groups, impact, education, certifications, development courses, memberships and coding profile. An impact entry may include an optional `story`.

### Updating projects and the profile

The website reads projects and the profile from the database. The files in `src/content` are only used when no database is configured, so a change to `projects.ts` or `profile.ts` does not show until the database is updated too. Print the SQL with `node scripts/create-projects-sql.mjs`, read it, and run it in the SQL editor: development first, production only after approval. It overwrites edits made to those records in the dashboard, and archives the projects listed in the script's `removedProjects`. Add a project's slug there when you remove it from `projects.ts`.

## Status and publishing rules

- `planned`: outline or placeholder only.
- `draft`: content being written.
- `review`: ready for editorial review, not public.
- `in_development`: course outline is being developed.
- `published`: approved for public access and indexing.
- `archived`: retained for history but removed from public access.

Set `published_at` when an item is first published. Update `updated_at` whenever content is edited. Do not publish a course unless its included lessons are ready.

## Security model

Row Level Security is enabled on every CMS table in the exposed `public` schema.

- `anon` and `authenticated` can select published `content_entries` and in-development course outlines only. Draft lesson bodies, article drafts, review items and archived records remain private.
- Public relationships are readable only when both linked records are public: published items or in-development course outlines.
- Public roles have no insert, update or delete privileges.
- `content_revisions` has no public access.
- The Supabase publishable key may be used by the application with these policies in place. Never expose a Supabase secret/service-role key in browser code.

For now, manage records through the Supabase Dashboard Table Editor using the project owner account. This is not an application admin interface; no website authoring route or author login has been enabled.

## Imported content

The initial data migration imported **43 records** from the existing validated content files:

| Content type | Records | Preserved state |
| --- | ---: | --- |
| Articles | 3 | Draft |
| Learning paths | 4 | Published |
| Courses | 2 | In development |
| Lessons | 10 | Two published; eight draft |
| Projects | 7 | Published |
| Resources | 16 | Published |
| Author profile | 1 | Published |

No draft article or lesson was published as part of the initial import. After the owner reviewed and published two lessons in the LLM application foundations module, anonymous-role verification showed 32 visible rows: four learning paths, two in-development course outlines, two published lessons, seven projects, sixteen resources and one author profile. Article drafts and the other eight lesson bodies remain invisible.

## Application integration status

The CMS repository adapter is connected to the Next.js App Router on the feature branch:

- Home, learning, projects, case-study, author and resources pages read public content from Supabase.
- The blog lists only published CMS articles. When no articles are published, it displays an editorial empty state.
- Course routes display the in-development course outline. Draft lesson titles may appear as outline metadata, but the full draft lesson bodies remain private.
- Lesson routes and sitemap entries include individually published lessons even when their parent course outline is still in development. Course pages themselves remain out of the sitemap until published.
- Lesson visual blocks support optimised images, Mermaid diagrams and Recharts charts with a tabular data alternative. Architecture infographics, interactive diagrams, process walkthroughs, educational infographics and KaTeX maths are also supported; code blocks use server-rendered Shiki highlighting.
- Lesson images are served from the public-read `lesson-media` Storage bucket (JPEG, PNG, WebP and AVIF; 10 MB maximum). Public access is SELECT-only; the website has no upload, update or delete endpoint. Upload approved teaching assets through the Supabase Dashboard.
- Article, course, project and lesson routes support dynamic slugs that are not known at build time.
- Content responses use a 60-second revalidation window. Dashboard edits and newly published records can appear without a code deployment after the application integration is deployed.
- Content is validated against the existing Zod schemas before rendering.
- If both Supabase environment variables are absent, the site falls back to the local validated content modules for local development. If CMS configuration is partially present or a configured CMS request fails, the reader throws rather than silently falling back to local draft data.

Set these variables for a local environment using `.env.local` or in Vercel:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project API URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public API key used with database RLS |

Where each environment gets its values (as of 2027-01-01):

- **Local:** `.env.local` holds the development project's values. Git ignores this file.
- **Vercel Preview:** uses the development project for all branches, except `feat/full-source-curriculum` and `feat/seo-aeo-production`. Those two merged branches have older branch-specific values that point to production.
- **Vercel Production:** uses the production project.

Use only the publishable key. No secret/service-role key is used by the site.

The development project was copied from production on 2027-01-01, including draft and archived content. The two do not sync: changes made in one do not appear in the other. Try content and schema changes in development first.

For now, manage records through the Supabase Dashboard Table Editor using the project owner account. This is not an application admin interface; no website authoring route or author login has been enabled. Public roles have no write permissions.

## Migrations

Schema and content changes are versioned under `supabase/migrations/` and applied to the production `murshi-dev` project. The initial schema, private revision policy, content seed and course-outline read policy are recorded as separate migrations. Apply future changes through reviewed migrations, not ad-hoc production SQL. Keep the database and repository migration history aligned.

Two migrations are not yet recorded in either project's migration history, so `supabase db push` would try to apply both:

- `20261230140600_editorial_display_titles.sql` updates titles and descriptions. Production already contains some of this text, so check for later wording edits and test in development before applying it.
- `20270101203000_sync_curriculum_schema_with_production.sql` records schema changes both projects already have. It is safe to re-run.

## Chapter view counter

`public.chapter_view_totals` holds views and unique visitors for each chapter and day. `public.chapter_view_visitors` holds that day's visitor codes only. Neither is reachable through the public API. The server calls `record_chapter_view`, which accepts a call only with `VIEW_COUNTER_SECRET`.

To set it up for a database:

1. Apply the migration `20270102190000_chapter_view_counter.sql`.
2. Run `node scripts/create-view-counter-secret.mjs` and run the SQL it prints in that database.
3. For Vercel, add `VIEW_COUNTER_SECRET` to the environment that uses that database. Use a different secret for production.

Apply `20270102200000_chapter_view_total.sql` too: it lets the site read a chapter’s total reads, shown beside its reading time and refreshed once a minute. A read is sent only after the chapter has been on screen for 5 seconds and scrolled, and the shown number counts each reader once per day.

Without the secret the site counts nothing. A unique visitor is per chapter per day: one person on three days counts three times, and people sharing a network and browser type may count once. Bot filtering is basic, so treat the numbers as close, not exact.

Totals by chapter:

```sql
select course_slug, lesson_slug, sum(views) as views, sum(visitors) as daily_visitors
from public.chapter_view_totals
group by 1, 2
order by views desc;
```

