# Architecture overview

## Direction
Murshi.dev is a technology education platform built incrementally on Next.js App Router, React and strict TypeScript. Public content should remain server-rendered by default. Client code is reserved for genuine interaction.

## Public route structure
- `/`: platform homepage and learning entry points.
- `/learn`: learning-path overview.
- `/courses`: course catalogue.
- `/courses/[slug]`: course outline and curriculum preview.
- `/notes`: engineering-notes landing page.
- `/projects`: native, Zod-validated project catalogue migrated from the original portfolio.
- `/resources`: curated official documentation links.
- `/about`: biography, experience, skills, impact, education, credentials and engineering principles.
- `/contact`: direct contact channels.

## Content boundary
Course records are validated with Zod in `src/content/courses.ts`. Catalogue and course-detail pages consume this contract rather than embedding content in presentation components. Content status is explicit: planned, draft or published. The initial course is an outline preview only; lessons and enrolment are not available.

Keep the content contract independent of the storage mechanism. When persistence is approved, introduce a server-side repository/service adapter that maps Supabase records to the same validated domain shape. Do not add database access or authoring permissions to client components.

## Migration bridge
The original portfolio is preserved under `public/portfolio/` with its relative image assets and remains available at `/portfolio/index.html`. Seven project summaries and their existing repository links are rendered natively from `src/content/projects.ts`. Professional experience, skills, impact, education, credentials, memberships and coding profile are validated in `src/content/profile.ts` and rendered by the native About page. The original portfolio remains intact as a reference and migration fallback.

## Boundaries
- `app/`: route composition, page metadata, sitemap and robots metadata.
- `components/ui/`: reusable presentation primitives.
- `components/layout/`: navigation, footer and page chrome.
- `components/shared/`: shared page composition.
- `content/`: validated static project, profile, course and editorial content.
- `features/` (future): domain features when justified.
- `lib/`: metadata and shared service boundaries.

Keep abstractions proportionate. Local structured content can precede a database. Supabase and external APIs require explicit approval.

## Future platform boundaries
Separate authentication (identity) from authorization (access). Enforce permissions server-side and at the database layer. Version APIs from their first release under `/api/v1`. Exposed Supabase tables require reviewed RLS policies. AI retrieval must be permission-aware and source-grounded.
