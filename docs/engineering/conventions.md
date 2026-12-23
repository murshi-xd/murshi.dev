# Engineering conventions

## TypeScript and React
- Strict TypeScript; model domain data explicitly and avoid `any`.
- Prefer Server Components and server-side data access.
- Keep components small, composable and focused.
- Use Client Components only when browser interaction or local state requires them.
- Avoid duplicated business logic and speculative abstractions.

## UI and accessibility
- Preserve the dark-tech identity: navy `#10151F`, electric blue `#2563EB`, off-white `#F8FAFC`, slate `#94A3B8`.
- Use semantic landmarks, meaningful heading order, labels, keyboard support and visible focus.
- Respect reduced-motion preferences and test narrow screens and desktop.
- Avoid unnecessary gradients, decorative motion and generic AI-product styling.

## Data and security
- Validate untrusted input at boundaries.
- Keep secrets server-side and out of source control.
- Separate authentication from authorization; never rely on frontend-only permission checks.
- Add rate limiting, safe errors and auditability when endpoints are introduced.
- Review dependencies and permissions before adding integrations.

## Testing and completion
- Add unit/component tests for meaningful logic and behaviour.
- Run typecheck, lint, tests and production build before proposing completion.
- Check accessibility, responsive behaviour and regressions for user-facing changes.
- Update docs and `.env.example` when configuration or architecture changes.
