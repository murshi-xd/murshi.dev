# Murshi.dev

Technology education and learning platform.

**Think like an engineer. Build with AI.**

## Current architecture
- Next.js App Router, React and strict TypeScript.
- Tailwind CSS v4; brand tokens in `src/app/globals.css`.
- Reusable UI, layout and shared components under `src/components/`.
- Zod for runtime validation at data boundaries when needed.
- Native routes are served from `src/app/`; the original portfolio remains available at `/portfolio/index.html` during content migration.
- No database, authentication, payments or AI services are connected in this phase.

## Public routes
- `/` — platform homepage.
- `/learn` — learning-path overview.
- `/courses` — course catalogue landing page; no courses are published yet.
- `/notes` — engineering-notes landing page; no notes are published yet.
- `/projects` — link to the preserved project portfolio.
- `/resources` — curated links to official engineering documentation and primary references.
- `/about` — background, focus areas and engineering principles.
- `/contact` — direct email and professional links.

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
`src/app/` routes and styles; `src/components/ui/` primitives; `src/components/layout/` site chrome; `src/components/shared/` shared composition; `public/portfolio/` migration bridge; `docs/` standards and decisions; `tests/` automated tests.

## Delivery
Use feature branches and PRs to `main`. `main` is connected to production. Never merge or deploy without explicit approval. Read `AGENTS.md`, `CLAUDE.md` and `docs/` before substantial changes.
