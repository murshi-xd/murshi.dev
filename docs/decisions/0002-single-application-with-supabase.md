# ADR 0002: One Next.js application with Supabase

- Status: Accepted
- Date: 2027-01-01

## Context
Murshi.dev serves a portfolio, a blog and a growing learning section from one repository maintained by one person. Content lives in Postgres. Learner accounts and AI features are planned but not built.

## Decision
Keep the website and its server-side code in one Next.js application, with Supabase as the managed Postgres database.

```text
Browser -> Next.js server (Vercel) -> Supabase (Postgres)
```

- The browser never queries the database. Readers in `src/lib/cms.ts` and `src/content/cms-readers.ts` are marked `server-only`.
- The server uses a publishable key, and row-level security decides which rows are public.
- Public pages are cached and refreshed in the background, so most visits do not reach the database.
- Each lesson page loads one lesson and its own course. Lists of lessons are read in pages without lesson bodies, because Supabase caps the rows in each response.

## Consequences
- One codebase, one deployment and one set of checks to maintain.
- The data is standard Postgres and can move to another host.
- Long-running work does not fit this model, because web requests must finish quickly.

## When to revisit
Add a separate service when a feature needs long-running or background work, such as multi-step AI agents, file processing or job queues. It should have its own deployment and use the same Postgres database. Traffic or the number of lessons alone is not a reason to split.

## Alternatives
- A separate API backend now: adds a second deployment, network calls and duplicated types, with no current feature that needs it.
- Self-managed Postgres: the same database engine, but backups, access control, storage and sign-in would have to be built and run separately.
