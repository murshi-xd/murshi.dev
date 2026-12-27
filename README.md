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
- Zod validates profile, learning paths, projects, courses and lesson content in `src/content/`.
- Native routes are served from `src/app/`; the original portfolio remains available at `/portfolio/index.html`.
- No database, authentication, payments or AI services are connected in this phase.

## Public routes
- `/` — personal landing page with professional background, engineering approach, platform mission, learning paths, projects and credentials.
- `/learn` — four learning paths, related course outlines and a resources call to action.
- `/blog` — technical articles and engineering notes.
- `/projects` — selected project summaries and links to verified engineering case studies.
- `/projects/[slug]` — detailed case studies for selected projects, with approach, architecture, evidence and limitations.
- `/resources` — curated official engineering documentation, linked from Learn.
- `/contact` — direct email and professional links.
- `/courses/[slug]` — course outline detail linked from Learn.
- `/courses/[slug]/lessons/[lessonSlug]` — lesson reader; draft lessons are labelled and excluded from indexing.

Legacy routes redirect: `/about` to the homepage About section, `/notes` to `/blog`, and `/courses` to `/learn`.

## Course content
Course outlines and lesson bodies are validated local content. AI Engineering Foundations remains in development. Its eight lessons are draft previews, not published course material. There is no enrolment, learner progress or authoring UI yet. See `docs/content/course-authoring.md`.

## Requirements
Node.js 20.9+ and npm 10+.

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
