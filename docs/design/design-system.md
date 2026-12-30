# Murshi.dev design system

## Principles
1. Personal identity before platform promotion.
2. Clear hierarchy and deliberate whitespace.
3. Consistent brand tokens and component variants.
4. Functional motion only; content remains available without animation.
5. Accessible contrast, focus, semantics and touch targets.
6. Responsive layouts designed from narrow screens upward.

## Colour tokens
The source of truth is `:root` in `src/app/globals.css`.

| Token | Value | Usage |
|---|---|---|
| `--color-brand-navy` | `#10151F` | Page background |
| `--color-brand-blue` | `#2563EB` | Primary actions and brand accent |
| `--color-brand-blue-bright` | `#60A5FA` | Heading/link highlight and secondary blue |
| `--color-brand-cyan` | `#22D3EE` | Focus and limited technical accents |
| `--color-brand-off-white` | `#F8FAFC` | Primary text |
| `--color-brand-slate` | `#94A3B8` | Secondary text |
| `--color-section-alt` | `#151E2B` | Alternate section background |
| `--color-surface` | `#151E2B` | Standard cards and grouped panels |
| `--color-surface-raised` | `#1B2636` | Elevated cards, project panels and callouts |

Use a three-level navy hierarchy: page background `#10151F`, alternate section/standard surface `#151E2B`, and raised surface `#1B2636`. Alternate sections should use a flat token surface rather than a multi-stop gradient. Reserve blue gradients for a small number of hero or illustration accents, with low opacity. Avoid one-off near-black panel colours that are darker than the primary page background. On the main navy background, the approved text colours have these approximate WCAG contrast ratios: off-white 17.5:1, slate 7.1:1, bright blue 7.2:1 and cyan 10.1:1. The primary blue `#2563EB` is reserved for fills and accents rather than small text on navy (approximately 3.5:1); use bright blue for text links.

## Layout and spacing
- Main content maximum width: approximately 1160px.
- Desktop section spacing: approximately 100px vertical.
- Mobile section spacing: approximately 72px vertical.
- Desktop floating navigation height: approximately 80px, including its outer breathing room.
- Mobile floating navigation height: approximately 68px, including its outer breathing room.
- Use a consistent grid and align content to the shared Container.
- Use the PageHero component rather than recreating hero spacing, heading sizes or background treatments with page-specific utility classes.
- Use the shared portfolio section rhythm for primary content sections; use a deliberate compact variant only for focused reading layouts.
- Avoid long line lengths for body text.

## Navigation language
- Use the compact floating pill inside the shared sticky header, with the original mark, wordmark, readable text links and one contact action.
- Keep the pill centred within the shared content width; do not revert to a full-bleed navigation bar.
- Preserve the native mobile disclosure menu and its touch-sized links.

## Shape language
- Primary CTA and compact action pills: fully rounded.
- Cards and editorial panels: restrained, near-square corners consistent with the original portfolio.
- Mobile navigation panel: softly rounded, with clear separation from the page.
- Do not apply a single radius to every element.

## Components
- Navbar and Footer own the shared brand shell.
- PageHero owns the shared hero hierarchy for every secondary route: optional back link, eyebrow/status, title, description and supporting content.
- Section owns the shared content width and vertical rhythm for reusable page sections; alternate sections use the documented alternate surface.
- Button variants: primary, secondary and ghost.
- Card is a common surface primitive; use named page-level classes for meaningful variants.
- SectionHeading owns eyebrow, title and description hierarchy.
- Reveal is progressive enhancement and must respect reduced motion.
- Prefer semantic links for navigation and buttons for actions.

## Interaction
- Hover states are subtle and do not convey essential information alone.
- Focus indicators remain visible on keyboard navigation.
- Primary controls have clear text labels and a minimum 44px target where they are intended for touch.
- Mobile menu remains keyboard-operable using native disclosure behaviour.
- Avoid automatic carousels, scroll hijacking and decorative animation that competes with reading.

## Homepage quality rules
- The hero must lead with Muhammed's name, the primary brand statement and a clear description of his engineering practice.
- Keep the architecture visual as a supporting explanation, not a replacement for personal identity.
- The About/experience section should explain background and professional journey without repeating the hero.
- The platform purpose and four learning paths remain in one homepage section.
- Use one shared content width and consistent horizontal alignment across sections.
- Grid cards containing related items should stretch consistently and align their calls to action.
- Secondary body and metadata text must remain legible on mobile; avoid decorative text below 10px where it carries meaning.

## Responsive behaviour
- One-column content on small screens.
- Two-column grids where cards remain readable.
- Three-column project cards only when sufficient width exists.
- Long navigation must not overflow; mobile disclosure replaces desktop links at the existing breakpoint.
- Test at 320px, 375px, 768px, 1024px and 1440px widths.

## Source of truth
Keep brand tokens in `src/app/globals.css`, additive editorial presentation tokens in `src/app/design-refresh.css`, reusable primitives in `src/components/ui/`, and shared page chrome in `src/components/layout/`. Update this document whenever a shared token or component contract changes.


## Learn and Blog content presentation
- Learn is the only primary learning destination and uses the shared `learningPaths` content model.
- Every learning path presents its intended audience, outcomes, topics and current material status.
- Course and lesson counts are derived from the validated course and lesson sources; never hard-code them in page copy.
- Distinguish published courses, courses in development and draft lesson previews. Never imply draft content is a published course.
- Resources remain a secondary action within Learn, not a primary navigation item.
- Blog is an editorial landing page. It may show the themes and formats the author intends to cover, but must not show fake article cards, dates or publication links.
- Add article routes only when reviewed article content exists.


## Accessibility verification boundary
Automated component tests currently verify the skip link, a single main landmark, named primary/footer navigation and native mobile disclosure structure. The implementation also provides global visible focus styling, semantic page landmarks, reduced-motion support and touch-sized menu links.

These code-level checks do not constitute a complete accessibility audit. Before release, perform keyboard-only navigation on desktop and mobile, screen-reader walkthroughs (VoiceOver and at least one desktop screen reader), zoom/reflow checks, colour-contrast checks for actual rendered component states, and reduced-motion interaction testing.


## Editorial refresh layer

The current Parwaan-inspired refinement is implemented in `src/app/design-refresh.css`, imported by `src/app/globals.css`. It adapts the reference's compact navigation and editorial restraint while retaining the Murshi.dev brand tokens, original mark, text-labelled navigation, existing routes and learning-focused information architecture. The new layer is additive: it does not change content, route definitions, course data or lesson mappings. See `docs/design/parwaan-inspired-refresh.md` for the decisions and phased rollout.
