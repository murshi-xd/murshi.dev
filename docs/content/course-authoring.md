# Course authoring

## Current approach
Course discovery is local-first. Course records are validated with Zod in `src/content/courses.ts` and rendered through the public course catalogue and `/courses/[slug]` route. The data contract is intentionally independent of the UI so a future content service can map database records to the same shape.

No database, learner authentication, enrolment, lesson progress or course editor is connected.

## Content states
- `planned`: outline exists; lesson content is not available.
- `draft`: content is being written or reviewed; do not present it as published.
- `published`: content has passed review and can be made available.

A course has its own `in-development` or `published` status. A published course must only expose lessons whose content is actually available.

## Course structure
Each course contains:
- Stable slug, title, description and level.
- Course publication status.
- Explicit learning outcomes.
- Ordered modules with titles and summaries.
- Ordered lessons with stable slugs, summaries and publication status.

Keep identifiers stable when titles are edited. Do not put long lesson bodies into catalogue cards; lesson content will have its own content boundary.

## Authoring standards
1. Write measurable outcomes that describe what a learner can explain or build.
2. Introduce prerequisites and concepts before applying them.
3. Include practical exercises and explain the decisions behind each implementation.
4. Cite primary documentation and distinguish facts from opinion.
5. Include failure cases, testing, security and accessibility where relevant.
6. Review lesson content before setting its status to `published`.

## Future persistence
When a backend is approved, preserve this public content contract behind a repository/service boundary. Enforce authoring permissions server-side and in database policies. Do not expose draft course or lesson records to unauthorised learners.
