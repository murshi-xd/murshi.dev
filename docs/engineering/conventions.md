# Engineering conventions

## TypeScript and React
- Strict TypeScript; model domain data explicitly and avoid `any`.
- Prefer Server Components and server-side data access.
- Keep components small, composable and focused.
- Use Client Components only when browser interaction or local state requires them.
- Avoid duplicated business logic and speculative abstractions.

## UI and accessibility
- Follow `docs/brand/brand-guidelines.md` and `docs/design/design-system.md`. Core colours are navy `#10151F`, electric blue `#2563EB`, off-white `#F8FAFC` and slate `#94A3B8`; cyan is a supporting accent.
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

### Automatic checks
- **Claude Code:** `.claude/settings.json` runs `.claude/hooks/check-before-stop.sh` before Claude finishes. It runs the type check and lint when code has changed, and sends any errors back to Claude to fix. It does not run the tests or the build.
- **GitHub:** the CI workflow runs the type check, lint, tests and build on every pushed branch. Lighthouse runs on pull requests to `main` and only warns.
- Design, tone, content quality and documentation updates still need a manual review.


## Visual language and interaction

Murshi.dev follows the documented personal-brand system: official navy and electric-blue palette, the original `murshi-mark.png` symbol, pill-shaped primary actions, a full-width blurred sticky navigation, animated link underlines, editorial section bands and restrained card hover treatments. Use the exact tokens and component variants rather than inventing new colours or treatments.

Keep shared styling in `src/app/globals.css` and reusable primitives in `src/components/ui/` and `src/components/layout/`. Use the original symbol asset rather than recreating the mark with text or a generic icon. Keep card and section treatments consistent across Home, Learn, Blog and Projects.

Motion is progressive enhancement. Scroll-reveal elements must render visible by default, activate only when IntersectionObserver is available, and respect `prefers-reduced-motion`. Avoid parallax, continuous motion on large surfaces, and animations that delay access to content.

The homepage should present one platform-introduction/learning-path section. Do not split the platform explanation and the four learning paths into two sections that repeat the same message. The hero architecture visual should remain distinct from the five-stage engineering-process section.
