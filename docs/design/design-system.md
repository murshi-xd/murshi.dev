# Murshi.dev design system

## Principles

1. Put the author's identity and engineering work before platform promotion.
2. Use clear hierarchy, deliberate whitespace and a consistent content grid.
3. Keep brand decisions centralised and express shared UI through the component system.
4. Use motion as progressive enhancement; content and controls remain usable without it.
5. Prioritise accessible contrast, semantics, keyboard focus and touch targets.
6. Design responsive layouts deliberately from narrow screens upward.
7. Preserve the learning platform's source-derived content and existing workflows during visual changes.

## Design-system architecture

**Once UI is the shared design-system foundation.** Its configuration is defined in `src/once-ui.config.ts`, initialised by `ThemeInit` in the root layout, and exposed through the providers in `src/components/providers/Providers.tsx`.

- `src/once-ui.config.ts`: canonical brand/accent/neutral palette seeds, page and surface colours, typography, border/surface/solid styles, theme, transitions and data visualisation defaults.
- `@once-ui-system/core`: React primitives plus its bundled foundational styles and design tokens (exposed through the package's `css/styles.css` and `css/tokens.css` exports).
- `@once-ui-system/core`: shared React primitives and layout, typography, control and theme components.
- `src/components/ui/` and `src/components/shared/`: Murshi.dev wrappers and compositions built on Once UI.
- `src/components/layout/`: site navigation, footer and page shell.
- `src/app/globals.css`: page-specific compositions, responsive rules, illustration styling and small site-level adaptations. It is not a second design-token system.
- Course, lesson and editorial data stays in the existing content/database layer. Visual components must not take ownership of curriculum data or publication state.

Use the current Once UI 3.x API. Do not copy Parwaan's Once UI 1.x component APIs or configuration directly.

## Murshi.dev brand

The palette belongs to Murshi.dev; the reference portfolio is inspiration for design-system engineering, not a source of brand identity.

| Brand value | Hex | Role |
|---|---|---|
| Navy | `#10151F` | Main page background |
| Electric blue | `#2563EB` | Brand seed and primary actions |
| Cyan | `#22D3EE` | Accent seed and limited technical/focus accents |
| Bright blue | `#60A5FA` | Readable secondary accent in bespoke compositions |
| Off-white | `#F8FAFC` | Primary text |
| Slate | `#94A3B8` | Neutral palette seed and secondary text |
| Surface | `#151E2B` | Standard panel and surface background |

The Once UI theme config uses custom brand, accent and neutral seeds, with a dark theme, navy page background and restrained filled surfaces. Where a bespoke illustration needs a fixed supporting colour, keep that styling local to the illustration rather than creating a competing global token palette.

## Typography

Keep the existing font roles:

- **Space Grotesk** — display and brand headings.
- **Inter** — body text, labels and interface copy.
- **JetBrains Mono** — code and technical metadata.

The font files are loaded through `next/font` in `src/once-ui.config.ts`, using the semantic Once UI variables `--font-heading`, `--font-body`, `--font-label` and `--font-code`. Shared typography should use Once UI `Heading` and `Text` variants. A page-specific display composition may retain its own type scale where it is an intentional part of the page's visual storytelling.

## Layout and spacing

- Main content maximum width: approximately 1160px.
- Desktop section spacing: approximately 100px vertical.
- Mobile section spacing: approximately 72px vertical.
- Use a consistent grid and align content to the shared `Container`.
- Use `PageHero` for secondary-route title hierarchy.
- Use `Section` for shared width and vertical rhythm; alternate sections use the documented alternate surface.
- Avoid long line lengths for body text.
- Keep lesson content readable and ensure supporting navigation does not obscure lesson controls.

## Shared component contracts

- **Navbar** and **Footer** own the shared brand shell.
- **PageLayout** owns the skip link, navigation, main landmark and footer.
- **Container** owns the shared content width and responsive horizontal padding.
- **PageHero** owns optional back link, eyebrow/status, title, description and supporting content.
- **SectionHeading** owns eyebrow, title and description hierarchy.
- **Section** owns reusable content width and vertical rhythm.
- **Button** exposes the Murshi.dev primary, secondary and ghost actions on top of Once UI Button.
- **Card** provides the common panel surface; use page-level classes for meaningful variants.
- **Reveal** is progressive enhancement and must respect reduced motion.

Use semantic links for navigation and buttons for actions. Prefer the shared wrappers over introducing page-local variants of common controls.

## Navigation and shape language

- Keep the floating navigation pill, original Murshi.dev mark, wordmark, visible text labels and one contact action.
- Preserve the native mobile disclosure menu and its touch-sized links.
- Primary actions may be rounded; cards and editorial panels use restrained corners rather than a single universal radius.
- Mobile navigation panels remain visually separate from page content.
- Do not replace essential labels with icon-only controls.

## Interaction and accessibility

- Hover states are subtle and never carry essential information alone.
- Focus indicators remain visible for keyboard navigation.
- Primary controls have clear labels and at least a 44px target where intended for touch.
- The mobile menu remains keyboard-operable through native disclosure behaviour.
- Respect `prefers-reduced-motion`.
- Avoid automatic carousels, scroll hijacking and decorative animation that competes with reading.
- Automated component tests do not constitute a complete accessibility audit. Before release, perform keyboard-only navigation on desktop and mobile, screen-reader walkthroughs (VoiceOver and at least one desktop screen reader), zoom/reflow checks, rendered-state contrast checks and reduced-motion interaction testing.

## Homepage quality rules

- The hero leads with Muhammed's name, the primary brand statement and a clear description of his engineering practice.
- Keep the custom AI-system architecture visual as supporting evidence, not a replacement for personal identity.
- The About/experience section explains background and professional journey without repeating the hero.
- The platform purpose and four learning paths remain in one homepage section.
- Use one shared content width and consistent horizontal alignment across sections.
- Related cards stretch consistently and align their calls to action.
- Secondary body and metadata text remain legible on mobile; avoid decorative text below 10px where it carries meaning.

## Learning and editorial content

- Learn is the primary learning destination and uses the existing `learningPaths` content model.
- Every learning path presents its intended audience, outcomes, topics and current material status.
- Course and lesson counts are derived from validated course and lesson sources; never hard-code them in page copy.
- Distinguish published courses, courses in development and draft lesson previews. Never imply draft content is a published course.
- Course pages preserve source-derived phases, modules, chapters, supporting exercises and completion criteria.
- Lesson pages prioritise readable line length, clear section hierarchy, code readability and focused exercises.
- Blog remains an editorial landing page. Do not show fake article cards, dates or publication links.
- Add article routes only when reviewed article content exists.
- Visual refactors must not change the content model, source-to-course mappings, publication states or existing learning interactions.

## Responsive verification

Test at 320px, 375px, 768px, 1024px and 1440px widths. Check that:
- navigation never overflows and the mobile disclosure remains usable;
- card grids collapse before their content becomes cramped;
- course phase/module/chapter controls remain operable;
- lesson text, diagrams and sidebars reflow without horizontal page scrolling;
- focus, contrast and reduced-motion behaviour remain usable.

## Source of truth

Keep shared design decisions in `src/once-ui.config.ts`, the shared wrappers in `src/components/ui/` and `src/components/shared/`, and site chrome in `src/components/layout/`. Keep `src/app/globals.css` focused on Murshi.dev-specific compositions and responsive layout. Update this document whenever a shared token or component contract changes.
