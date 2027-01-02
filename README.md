# Murshi.dev

Personal engineering brand and technology education platform.

**Think like an engineer. Build with AI.**

Understand systems. Make decisions. Build intelligent technology.

## Brand and design
- Brand strategy and messaging: `docs/brand/`.
- Design system, typography and motion: `docs/design/`.
- Official palette: navy `#10151F`, electric blue `#2563EB`, off-white `#F8FAFC`, slate `#94A3B8`; cyan is a supporting accent.

## Current architecture
- Next.js App Router, React and strict TypeScript.
- Tailwind CSS v4; brand tokens in `src/app/globals.css`.
- Reusable UI, layout and shared components under `src/components/`.
- Supabase (Postgres) stores the content. Only server-side code reads it, and row-level security controls what is public.
- Zod validates profile, learning paths, projects, courses and lesson content in `src/content/`.
- Native routes are served from `src/app/`; the original portfolio is kept in `public/portfolio/`, and its address redirects to `/`.
- Authentication, payments and AI services are not connected yet.

The website and its server code are deliberately one application. [ADR 0002](docs/decisions/0002-single-application-with-supabase.md) explains why, and when a separate backend would make sense.

## Public routes
- `/` — personal landing page with professional background, platform mission, learning paths, projects and credentials.
- `/learn` — four learning paths and related course outlines.
- `/blog` — technical articles and engineering notes.
- `/projects` — selected project summaries and links to verified engineering case studies.
- `/projects/[slug]` — detailed case studies for selected projects, with approach, architecture, evidence and limitations.
- `/resources` — curated official engineering documentation, linked from Learn.
- `/about` — background, journey, skills and editorial approach.
- `/contact` — redirects to the homepage's contact section.
- `/courses/[slug]` — course outline detail linked from Learn.
- `/courses/[slug]/lessons/[lessonSlug]` — lesson reader; draft lessons are labelled and excluded from indexing.

Legacy routes redirect: `/author/muhammed-murshid` to `/about` (permanently), `/notes` to `/blog`, and `/courses` to `/learn`.

## Course content
Four course outlines are stored in Supabase and are in development. A lesson becomes public only when its chapter is published. There is no enrolment, learner progress or authoring UI yet. See `docs/content/curriculum-model.md` and `docs/content/supabase-cms.md`.

## Requirements
Node.js 22 (see `.nvmrc`) and npm 10+. Without Supabase settings, the site runs on local fallback content; see `.env.example`.

## Commands
```bash
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

## Delivery
Use feature branches and PRs to `main`. `main` is connected to production. Never merge or deploy without explicit approval. Read `AGENTS.md`, `CLAUDE.md`, `docs/brand/`, `docs/design/` and `docs/engineering/` before substantial changes.
