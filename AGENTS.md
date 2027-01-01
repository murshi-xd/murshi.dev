# Repository instructions for coding agents

Read this file and `CLAUDE.md` before changing the repository. Engineering standards: `docs/engineering/conventions.md`. Architecture: `docs/architecture/overview.md` and `docs/decisions/`.

## Workflow
- Inspect before editing; prefer incremental changes over rewrites.
- Preserve existing content, routes, interactions, brand assets and responsive behaviour unless explicitly asked otherwise.
- Work on a feature branch and submit a PR to `main`. Never merge, publish or deploy without explicit user approval.
- Never claim checks passed unless actually run and inspected.
- Do not add Supabase, authentication, payments, AI agents or external services without approval.
- Never commit secrets, personal data, `.env` files or generated output.

## Implementation
- Use strict TypeScript; avoid `any` and unsafe casts.
- Prefer Server Components; use Client Components only for real browser interaction/state.
- Use semantic, accessible, responsive UI with visible focus and keyboard support.
- Separate content/data from presentation as real use cases emerge; avoid speculative abstraction.
- Validate untrusted input at boundaries; handle loading, empty and error states.
- Add tests for meaningful behaviour; run typecheck, lint, tests and build.
- Update documentation when architecture or behaviour changes.

## Completion report
Summarise changed files, decisions, verification results, limitations and follow-up. Never claim a deployment happened unless verified.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
