# Architecture overview

## Direction
Murshi.dev is a personal engineering brand and technology education platform. The homepage introduces Muhammed Murshid, his professional background, then explains the platform's purpose and four learning paths. Public content remains server-rendered by default.

## Public route structure
- `/`: personal landing page with About, experience, platform mission, learning-path previews, selected projects and credentials.
- `/learn`: the four learning paths, each drawn as a line of its key areas and linking to its course.
- `/blog`: the articles as a list of rows (or a note that none is published yet).
- `/blog/[slug]`: an article. The route loads it and builds its metadata; `ArticleView` in `src/components/blog/` lays it out with the reading layout lessons use. Drafts are labelled and no-indexed.
- `/about`: introduction, profiles, the filterable journey, skills, further education and the editorial approach.
- `/cookies`: the cookie and analytics notice, with the cookie settings control.
- `/projects`: native, Zod-validated project catalogue migrated from the original portfolio. Every project is shown with its drawn picture.
- `/projects/[slug]`: statically generated engineering case studies for projects with structured evidence, each opening with the project's picture. Projects without reviewed detail remain listing-only.
- `/resources`: curated official documentation links in collections, each reachable from a row of jump links; reached from Learn.
- `/contact`: redirects to the homepage's last section (`/#contact`), where the menu's “Get in touch” leads.
- `/courses/[slug]`: a course and its outline, drawn as a route of phases, modules and chapters, linked from the relevant learning path.
- `/courses/[slug]/lessons/[lessonSlug]`: lesson reader. The route loads the lesson and its neighbours; `LessonView` in `src/components/learning/` lays it out. Draft lessons remain clearly labelled and no-indexed.

Legacy routes redirect: `/author/muhammed-murshid` to `/about` (permanently), `/notes` to `/blog`, and `/courses` to `/learn`.

## Content boundary
Learning paths are shared structured content in `src/content/learning-paths.ts`, reused by the homepage and Learn page. Learn derives its course and lesson status counts from the validated course and lesson records. Professional background and skills are validated in `src/content/profile.ts`. Course and lesson records remain validated with Zod in `src/content/`. Draft courses and lessons are not presented as published learning material.

Keep content contracts independent of storage. When persistence is approved, introduce a server-side repository/service adapter. Do not add database access or authoring permissions to client components.

## Migration bridge
The original portfolio is preserved under `public/portfolio/` with its relative image assets. Its address, `/portfolio/index.html`, redirects to `/`, so it does not compete with the site in search. Seven selected project summaries and their existing repository links are rendered natively from `src/content/projects.ts`. Four projects currently have structured case studies; detail content records approach, architecture, evidence and limitations separately from the short listing summary. The original portfolio remains intact as a migration fallback.

## Boundaries
- `app/`: route composition, page metadata, sitemap and robots metadata.
- `components/ui/`: reusable presentation primitives.
- `components/layout/`: navigation, footer and page chrome.
- `components/shared/`: shared page composition: the page language (`page.module.css`), the reading layout a lesson and an article share (`reading.module.css`) and section openings.
- `components/home/`, `components/projects/`, `components/learn/`, `components/courses/`, `components/learning/`, `components/contact/`, `components/blog/`, `components/resources/`, `components/about/`: a page's own sections and styles, beside their CSS module (home, projects and case studies, Learn, a course and its outline, a lesson and its figures, the “Email me” link and the Contact page, the article list and an article, Resources, the About page). The cookie notice's stylesheet sits with the consent pieces in `components/analytics/`.
- `content/`: validated learning paths, projects, profile, course and lesson content.
- `lib/`: metadata and shared service boundaries.

Keep abstractions proportionate. Local structured content can precede a database. Supabase and external APIs require explicit approval.

## Chapter view counts

A lesson page posts to `/api/views`, the one server endpoint. It checks the caller and that the chapter is published, then records the view through a database function. See `docs/content/supabase-cms.md`.
