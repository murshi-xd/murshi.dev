# Engineering conventions

## TypeScript and React
- Strict TypeScript; model domain data explicitly and avoid `any`.
- Prefer Server Components and server-side data access.
- Keep components small, composable and focused.
- Use Client Components only when browser interaction or local state requires them.
- Avoid duplicated business logic and speculative abstractions.

## UI and accessibility
- Follow `docs/brand/brand-guidelines.md` and `docs/design/design-system.md`. Core colours are near-black `#090B10`, electric blue `#2563EB`, white, and neutral `#E0E0E0` for body text; cyan is a supporting accent.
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

Murshi.dev follows the documented personal-brand system: a near-black page with an electric-blue accent, the original `murshi-mark.png` symbol, pill-shaped actions, a centred floating menu, open sections divided by space and hairlines, and drawn diagrams in place of decorative cards. Use the exact tokens and component variants rather than inventing new colours or treatments.

Keep shared tokens and the site shell in `src/app/globals.css`, reusable primitives in `src/components/ui/` and `src/components/layout/`, the page language every page shares in `src/components/shared/page.module.css`, the reading layout a lesson and an article share in `src/components/shared/reading.module.css`, and a page's own sections beside their CSS module (`src/components/home/` for the homepage, `src/components/projects/` for project cards, pictures and case studies, `src/components/learn/` for the Learn page's stylesheet (its sections are in `src/app/learn/page.tsx`), `src/components/courses/` for a course page and its outline, `src/components/learning/` for the lesson page and lesson figures, `src/components/contact/` for the “Email me” link, `src/components/blog/` for the list of articles and an article, `src/components/resources/` and `src/components/about/` for those pages' stylesheets, and `src/components/analytics/` for the cookie notice's). A class taken from a CSS module must exist in it: a misspelt one fails silently, so `tests/CssModuleClasses.test.ts` checks them all. A class in one CSS module must not restyle a property that another module's class already sets on the same element; add a class for a new property instead. Use the original symbol asset rather than recreating the mark with text or a generic icon. Keep card and section treatments consistent across Home, Learn, Blog and Projects.

Motion is progressive enhancement. Scroll-reveal elements must render visible by default, activate only when IntersectionObserver is available, and respect `prefers-reduced-motion`. Avoid parallax and animations that delay access to content. Continuous motion is limited to the homepage signal field and four-layer picture described in `docs/design/motion-and-interactions.md`; both stop under reduced motion.

The homepage should present one platform-introduction/learning-path section. Do not split the platform explanation and the four learning paths into two sections that repeat the same message. The hero's four-layer picture should remain distinct from the five-stage engineering-process section.
