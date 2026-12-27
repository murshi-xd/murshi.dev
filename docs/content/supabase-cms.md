# Supabase content CMS

## Project

- Supabase project: `murshi-dev`
- Project reference: `hjzscuplpuxfdadnzksj`
- Region: `eu-west-2` (London)
- Database: PostgreSQL 17

The CMS foundation creates a content data model, migrates the existing structured content, and applies a public-read security boundary. It does not add an admin dashboard, learner accounts, enrolment, or a write API.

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

`content` contains `level`, `outcomes`, and `modules`. Each module contains its stable `slug`, `title`, `summary`, and ordered lesson outline metadata.

Use `in_development` for a course that is not yet published. A course must not be marked published while any lesson intended to be included remains unpublished.

### Lesson

Set `content_type = 'lesson'` and `parent_id` to the owning course. `content` contains `moduleSlug`, `durationMinutes`, `outcomes`, `blocks`, and `sources`. Preserve the current lesson block types: `lead`, `heading`, `paragraph`, `code`, `list`, and `callout`.

### Project

`content` contains optional `context`, `repositoryUrl`, and `caseStudy`. A case study preserves the existing introduction, challenge, approach, architecture, evidence, limitations and takeaway fields. Do not add performance or business metrics unless independently verified.

### Resource

`content` contains fields such as `publisher`, `category`, `detail`, and `url`. The application should validate URLs before rendering external links.

### Profile

`content` contains the existing professional profile shape: experience, skill groups, impact, education, certifications, development courses, memberships and coding profile.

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
- Public relationships are readable only when both linked records are published.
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
| Lessons | 10 | Draft |
| Projects | 7 | Published |
| Resources | 16 | Published |
| Author profile | 1 | Published |

No draft article or lesson was published as part of the import. Public-role verification showed 28 visible rows: four learning paths, two in-development course outlines, seven projects, sixteen resources and one author profile. Article drafts and lesson bodies remained invisible.

## Application integration status

The database schema, RLS policies and imported content are live. The current Next.js pages still use the validated local content modules under `src/content/`; the website is **not yet reading from the database**.

The next application milestone is to add a server-side content repository that:

1. Reads published rows through the Supabase Data API using the publishable key and RLS.
2. Validates each JSON payload with the existing Zod models.
3. Preserves the local content as a controlled migration fallback until all records are imported and verified.
4. Converts article, course, lesson, project, learning-path, resource and profile reads to the repository boundary.
5. Updates route rendering and the sitemap so newly created slugs can resolve without a code deployment.
6. Uses bounded revalidation so dashboard edits become visible without a redeployment.
7. Adds integration tests for publication, archiving, draft invisibility, unknown slugs and sitemap inclusion.

Until that work is complete, editing a row in Supabase will not change the live site. Database content changes will not need a deployment once the application repository integration is deployed.

## Migrations

Schema and content changes are versioned under `supabase/migrations/` and applied to the `murshi-dev` project. The initial schema, private revision policy, content seed and course-outline read policy are recorded as separate migrations. Apply future changes through reviewed migrations, not ad-hoc production SQL. Keep the database and repository migration history aligned.
