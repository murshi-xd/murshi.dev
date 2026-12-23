# Architecture overview

## Direction
Murshi.dev is a technology education platform built incrementally on Next.js App Router, React and strict TypeScript. Public content should remain server-rendered by default. Client code is reserved for genuine interaction.

## Migration bridge
The original portfolio is preserved under `public/portfolio/` with its relative image assets and remains available at `/portfolio/index.html`. The native homepage now serves at `/`. The Learn, Courses, Engineering Notes and Projects routes provide the first public information architecture. The old portfolio remains intact while its content is migrated; do not remove it until native pages pass content, visual, responsive, accessibility and SEO parity checks.

## Boundaries
- `app/`: route composition and page metadata.
- `components/ui/`: reusable presentation primitives.
- `components/layout/`: navigation, footer and page chrome.
- `components/shared/`: shared page composition.
- `content/` (future): structured editorial/course content.
- `features/` (future): domain features when justified.
- `lib/` (future): validation, configuration and service boundaries.

Keep abstractions proportionate. Local structured content can precede a database. Supabase and external APIs require explicit approval.

## Future platform boundaries
Separate authentication (identity) from authorization (access). Enforce permissions server-side and at the database layer. Version APIs from their first release under `/api/v1`. Exposed Supabase tables require reviewed RLS policies. AI retrieval must be permission-aware and source-grounded.
