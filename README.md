# Murshi.dev

Technology education and learning platform.

**Think like an engineer. Build with AI.**

## Current architecture
- Next.js App Router, React and strict TypeScript.
- Tailwind CSS v4; brand tokens in `src/app/globals.css`.
- Reusable UI, layout and shared components under `src/components/`.
- Zod validates local structured course content in `src/content/`.
- Native routes are served from `src/app/`; the original portfolio remains available at `/portfolio/index.html` during content migration.
- No database, authentication, payments or AI services are connected in this phase.

## Public routes
- `/` — platform homepage.
- `/learn` — learning-path overview.
- `/courses` — course catalogue with development-status labels.
- `/courses/[slug]` — structured course outline preview.
- `/notes` — engineering-notes landing page; no notes are published yet.
- `/projects` — link to the preserved project portfolio.
- `/resources` — curated links to official engineering documentation and primary references.
- `/about` — background, focus areas and engineering principles.
- `/contact` — direct email and professional links.

## Course content
Course outlines are validated local content. The initial AI Engineering Foundations entry is marked in development; its lessons are planned outlines, not published learning material. There is no enrolment, learner progress or authoring UI yet. See `docs/content/course-authoring.md`.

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
`src/app/` routes and styles; `src/components/ui/` primitives; `src/components/layout/` site chrome; `src/components/shared/` shared composition; `src/content/` validated editorial and course data; `public/portfolio/` migration bridge; `docs/` standards and decisions; `tests/` automated tests.

## Delivery
Use feature branches and PRs to `main`. `main` is connected to production. Never merge or deploy without explicit approval. Read `AGENTS.md`, `CLAUDE.md` and `docs/` before substantial changes.
