# ADR 0001: Frontend framework

- Status: Accepted for the initial platform foundation
- Date: 2026-12-23

## Context
The current public site is a static HTML/CSS/JavaScript portfolio. The roadmap includes public editorial pages and later authenticated learning experiences, versioned APIs and permission-aware AI support. Migration must preserve the existing site while enabling incremental development.

## Decision
Use Next.js App Router, React and strict TypeScript, with Tailwind CSS v4 and reusable components. Keep public routes server-rendered by default. Preserve the verified static portfolio under `public/portfolio/` while native routes are introduced. The native homepage serves at `/`; the legacy portfolio remains available at `/portfolio/index.html` until content and experience parity is reviewed. Parity was reached in January 2027: that address now redirects to `/`, and the file stays in the repository.

## Consequences
- Provides one application architecture for public pages and future learner routes.
- Adds framework/build complexity compared with static HTML or a content-first static generator.
- Requires careful migration; do not remove the legacy bridge prematurely.
- Does not approve Supabase, authentication, payments or AI services.

## Alternatives
- Static HTML: simplest today, but structured learning features would require new architecture later.
- Astro: excellent for content-heavy static pages and interactive islands; valid if the product remains mainly editorial. Next.js is selected because the approved roadmap includes an integrated learning application and server-side permission boundaries.
