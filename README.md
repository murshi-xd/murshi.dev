# Murshi.dev

Technology education and learning platform.

**Think like an engineer. Build with AI.**

## Current architecture
- Next.js App Router, React and strict TypeScript.
- Tailwind CSS v4; brand tokens in `src/app/globals.css`.
- Reusable UI, layout and shared components under `src/components/`.
- Zod validates local structured course and lesson content in `src/content/`.
- Native routes are served from `src/app/`; the original portfolio remains available at `/portfolio/index.html` during content migration.
- No database, authentication, payments or AI services are connected in this phase.

## Public routes
- `/` — platform homepage.
- `/learn` — learning-path overview.
- `/courses` — course catalogue with development-status labels.
- `/courses/[slug]` — structured course outline preview.
- `/courses/[slug]/lessons/[lessonSlug]` — lesson reader; draft lessons are labelled and excluded from indexing.
- `/notes` — engineering-notes landing page; no notes are published yet.
- `/projects` — seven selected project summaries with verified repository links; the original portfolio remains available for background details.
- `/resources` — curated links to official engineering documentation and primary references.
- `/about` — biography, professional experience, skills, education, impact, credentials and engineering principles.
- `/contact` — direct email and professional links.

## Course content
Course outlines and lesson bodies are validated local content. AI Engineering Foundations remains in development. All eight lessons are draft previews for review, not published course material. There is no enrolment, learner progress or authoring UI yet. See `docs/content/course-authoring.md`.

## Requirements
Node.js 20.9+ and npm 10+.

## Commands
```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

## Structure
`src/app/` routes and styles; `src/components/ui/` primitives; `src/components/layout/` site chrome; `src/components/shared/` shared composition; `src/content/` validated editorial, project, profile, course and lesson data; `public/portfolio/` migration bridge; `docs/` standards and decisions; `tests/` automated tests.

## Delivery
Use feature branches and PRs to `main`. `main` is connected to production. Never merge or deploy without explicit approval. Read `AGENTS.md`, `CLAUDE.md` and `docs/` before substantial changes.
