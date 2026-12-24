# Course authoring

## Current approach
Course outlines and lesson bodies are local-first content validated with Zod in `src/content/`. Course discovery renders through the public catalogue and `/courses/[slug]`; lesson bodies render through `/courses/[slug]/lessons/[lessonSlug]`. The content contract is intentionally independent of the UI so a future content service can map database records to the same shape.

No database, learner authentication, enrolment, lesson progress or course editor is connected.

## Content states
- `planned`: outline exists; lesson content is not available.
- `draft`: content is being written or reviewed. It may be shown as an explicitly labelled, no-index preview; never represent it as published.
- `published`: content has passed review and can be made available and indexed.

A course has its own `in-development` or `published` status. A published course must only expose lessons whose content is actually published.

## Course structure
Each course contains:
- Stable slug, title, description and level.
- Course publication status.
- Explicit learning outcomes.
- Ordered modules with titles and summaries.
- Ordered lessons with stable slugs, summaries and publication status.

Keep identifiers stable when titles are edited. Do not put long lesson bodies into catalogue cards; lesson content has its own content boundary.

## Lesson content
Lesson records live in `src/content/lessons.ts` and are validated independently from the course catalogue. A lesson includes:
- Course and module identifiers, stable slug, title and summary.
- Explicit draft or published state and an estimated reading time.
- Measurable learning outcomes.
- Ordered content blocks for leads, headings, paragraphs, lists, callouts and labelled JSON, TypeScript or Python code examples.
- Primary documentation and security references.

Draft lesson pages carry a visible draft notice and `noindex, nofollow` metadata. Only published lessons are added to the sitemap. The course itself remains in development until its content and learning experience have been reviewed.

## Authoring standards
1. Write measurable outcomes that describe what a learner can explain or build.
2. Introduce prerequisites and concepts before applying them.
3. Include practical exercises and explain the decisions behind each implementation.
4. Cite primary documentation and distinguish facts from opinion.
5. Include failure cases, testing, security and accessibility where relevant.
6. Review lesson content before setting its status to `published`.
7. Validate lesson routes, metadata, source links and content rendering with automated tests.

## Future persistence
When a backend is approved, preserve this public content contract behind a repository/service boundary. Enforce authoring permissions server-side and in database policies. Do not expose draft course or lesson records to unauthorised learners.
