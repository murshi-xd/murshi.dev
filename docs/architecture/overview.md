# Architecture overview

## Direction
Murshi.dev is a technology education platform built incrementally on Next.js App Router, React and strict TypeScript. Public content should remain server-rendered by default. Client code is reserved for genuine interaction.

## Public route structure
- `/`: platform homepage and learning entry points.
- `/learn`: learning-path overview.
- `/courses`: course catalogue landing page.
- `/notes`: engineering-notes landing page.
- `/projects`: project portfolio migration entry point.
- `/resources`: curated official documentation links.
- `/about`: author background and engineering principles.
- `/contact`: direct contact channels.

## Migration bridge
The original portfolio is preserved under `public/portfolio/` with its relative image assets and remains available at `/portfolio/index.html`. Native routes now serve the public site. The old portfolio remains intact while its project and professional content is migrated; do not remove it until native pages pass content, visual, responsive, accessibility and SEO parity checks.

## Boundaries
- `app/`: route composition, page metadata, sitemap and robots metadata.
- `components/ui/`: reusable presentation primitives.
- `components/layout/`: navigation, footer and page chrome.
- `components/shared/`: shared page composition.
- `content/` (future): structured editorial/course content.
- `features/` (future): domain features when justified.
- `lib/` (future): validation, configuration and service boundaries.

Keep abstractions proportionate. Local structured content can precede a database. Supabase and external APIs require explicit approval.

## Future platform boundaries
Separate authentication (identity) from authorization (access). Enforce permissions server-side and at the database layer. Version APIs from their first release under `/api/v1`. Exposed Supabase tables require reviewed RLS policies. AI retrieval must be permission-aware and source-grounded.
