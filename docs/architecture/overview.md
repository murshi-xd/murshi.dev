# Architecture overview

## Direction
Murshi.dev is a personal engineering brand and technology education platform. The homepage introduces Muhammed Murshid, his professional background and approach to engineering, then explains the platform's purpose and four learning paths. Public content remains server-rendered by default.

## Public route structure
- `/`: personal landing page with About, experience, engineering approach, platform mission, learning-path previews, selected projects and credentials.
- `/learn`: the four learning paths, with relevant course outlines integrated into each path and a curated resources call to action.
- `/blog`: editorial landing page for technical articles and engineering notes. Article detail routes will be introduced when reviewed content exists.
- `/projects`: native, Zod-validated project catalogue migrated from the original portfolio.
- `/projects/[slug]`: statically generated engineering case studies for projects with structured evidence. Projects without reviewed detail remain listing-only.
- `/resources`: curated official documentation links, reached from Learn.
- `/contact`: direct contact channels.
- `/courses/[slug]`: course outline detail linked from the relevant learning path.
- `/courses/[slug]/lessons/[lessonSlug]`: lesson reader. Draft lessons remain clearly labelled and no-indexed.

Legacy routes redirect: `/about` to the homepage About section, `/notes` to `/blog`, and `/courses` to `/learn`.

## Content boundary
Learning paths are shared structured content in `src/content/learning-paths.ts`, reused by the homepage and Learn page. Learn derives its course and lesson status counts from the validated course and lesson records. Professional background and skills are validated in `src/content/profile.ts`. Course and lesson records remain validated with Zod in `src/content/`. Draft courses and lessons are not presented as published learning material.

Keep content contracts independent of storage. When persistence is approved, introduce a server-side repository/service adapter. Do not add database access or authoring permissions to client components.

## Migration bridge
The original portfolio is preserved under `public/portfolio/` with its relative image assets and remains available at `/portfolio/index.html`. Seven selected project summaries and their existing repository links are rendered natively from `src/content/projects.ts`. Four projects currently have structured case studies; detail content records approach, architecture, evidence and limitations separately from the short listing summary. The original portfolio remains intact as a migration fallback.

## Boundaries
- `app/`: route composition, page metadata, sitemap and robots metadata.
- `components/ui/`: reusable presentation primitives.
- `components/layout/`: navigation, footer and page chrome.
- `components/shared/`: shared page composition.
- `content/`: validated learning paths, projects, profile, course and lesson content.
- `lib/`: metadata and shared service boundaries.

Keep abstractions proportionate. Local structured content can precede a database. Supabase and external APIs require explicit approval.
