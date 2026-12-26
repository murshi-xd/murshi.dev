# Course authoring

## Current approach
Course outlines and lesson bodies are local-first content validated with Zod in `src/content/`. Learning paths on Home and Learn link directly to related courses; there is no separate course catalogue landing page. Course outlines render through `/courses/[slug]`, and lesson bodies render through `/courses/[slug]/lessons/[lessonSlug]`.

No database, learner authentication, enrolment, lesson progress or course editor is connected.

## Content states
- `planned`: outline exists; lesson content is not available.
- `draft`: content is being written or reviewed. It may be shown as an explicitly labelled, no-index preview; never represent it as published.
- `published`: content has passed review and can be made available and indexed.

A course has its own `in-development` or `published` status. A published course must only expose lessons whose content is actually published.

## Lesson content
Lesson records live in `src/content/lessons.ts` and are validated independently from the course catalogue. A lesson includes stable identifiers, publication state, reading time, outcomes, ordered content blocks and primary documentation references.

Draft lesson pages carry a visible draft notice and `noindex, nofollow` metadata. Only published courses and lessons are added to the sitemap.

## Authoring standards
1. Write measurable outcomes that describe what a learner can explain or build.
2. Introduce prerequisites and concepts before applying them.
3. Include practical exercises and explain the decisions behind each implementation.
4. Cite primary documentation and distinguish facts from opinion.
5. Include failure cases, testing, security and accessibility where relevant.
6. Review lesson content before setting its status to `published`.
7. Validate lesson routes, metadata, source links and content rendering with automated tests.

## Future persistence
When a backend is approved, preserve the public content contract behind a repository/service boundary. Enforce authoring permissions server-side and in database policies. Do not expose draft course or lesson records to unauthorised learners.
