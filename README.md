# Murshi.dev

Technology education and learning platform.

**Think like an engineer. Build with AI.**

## Current architecture
- Next.js App Router, React and strict TypeScript.
- Tailwind CSS v4; brand tokens in `src/app/globals.css`.
- Reusable UI, layout and shared components under `src/components/`.
- Zod for runtime validation at data boundaries when needed.
- Verified existing portfolio retained at `public/portfolio/`; root temporarily redirects there to preserve the current experience during migration.
- No database, authentication, payments or AI services are connected in this phase.

## Requirements
Node.js 20.9+ (Node 24 LTS recommended), npm 10+.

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
