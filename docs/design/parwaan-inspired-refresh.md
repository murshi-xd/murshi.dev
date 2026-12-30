# Parwaan-inspired visual refresh

## Goal

Refine Murshi.dev's existing visual system using selected interaction and composition principles from the public `aaadhlll/parwaan` portfolio. This is an adaptation, not a clone. Preserve Murshi.dev's own identity, information architecture, content, routes and learning workflows.

## Reference patterns

The Parwaan repository demonstrates:
- A compact floating navigation surface rather than a full-bleed navigation bar.
- Strong editorial hierarchy with deliberate whitespace.
- Large visual project storytelling, with supporting text kept concise.
- Shared page components and central design configuration.
- Custom interaction details instead of relying only on generic card grids.
- Responsive navigation and reduced-motion fallbacks.

Reference source: https://github.com/aaadhlll/parwaan/tree/portfolio-refresh

## Murshi.dev decisions

### Brand identity

Retain the established Murshi.dev palette and assets:
- Navy `#10151F` for the page.
- Electric blue `#2563EB` for primary actions.
- Bright blue `#60A5FA` for readable accent text.
- Off-white `#F8FAFC` for primary text.
- Slate `#94A3B8` for secondary text.
- Cyan `#22D3EE` only as a supporting technical and focus accent.
- Original `/portfolio/murshi-mark.png` mark and existing Space Grotesk, Inter and JetBrains Mono font roles.

Do not import Parwaan's name, assets, colours, copy, or voice-agent concept.

### Navigation

Use a compact, floating, translucent pill with the existing brand mark and wordmark, text-labelled navigation, and one primary contact action. Keep the native mobile disclosure menu and readable labels. Do not replace essential labels with icon-only controls.

### Editorial hierarchy

- Make the author's identity and engineering position the first thing a visitor understands.
- Keep the architecture visual as supporting evidence, not a substitute for the message.
- Use consistent section alignment and generous but controlled vertical rhythm.
- Keep alternate sections quiet and flat rather than introducing additional gradients.
- Reduce uniform dashboard-like depth on cards. Use framed surfaces and restrained hover feedback.

### Learning experience

The platform is not a personal portfolio alone. Learning remains the primary product:
- Course cards must make audience, level, outcomes and learning status easy to scan.
- Course pages must preserve source-derived phases, modules, chapters and completion criteria.
- Lesson pages prioritise readable line length, clear section hierarchy, code readability and focused exercises.
- Keep the content model and all source-to-course mappings unchanged during visual work.
- Never present planned outlines or draft lessons as published content.

### Motion and accessibility

- Motion is progressive enhancement and never gates access to content.
- Keep visible keyboard focus, semantic links and touch-friendly targets.
- Respect `prefers-reduced-motion`.
- Avoid autoplay, scroll hijacking, parallax and continuous decorative motion.
- Do not let the floating navigation obscure page headings or lesson controls.

## Implementation sequence

1. **Foundation:** navigation shell, colour/surface tokens, type scale, spacing and motion.
2. **Shared compositions:** PageHero, Section, SectionHeading, Card, buttons and responsive layout.
3. **Homepage:** editorial hero, platform introduction, learning path discovery, selected work and engineering approach.
4. **Learning:** Learn, course detail and lesson reader, with no content or route changes.
5. **Editorial pages:** Blog, Projects, project case studies, Resources and About.
6. **Verification:** typecheck, lint, tests, production build, visual comparison at 320, 375, 768, 1024 and 1440 CSS-pixel widths, keyboard navigation and reduced-motion checks.

## Scope boundary

This refresh is presentation-only. Do not change course data, lesson content, database state, authentication, payments, AI services, production environment variables, or deployment configuration. Keep work on a feature branch and submit it for review; do not merge or deploy without explicit approval.

## Implemented in the current PR branch

- Add the reference-informed visual direction as a documented implementation decision.
- Refine the shared navigation into a floating pill while retaining its current routes and labels.
- Apply quieter editorial surface treatments to shared cards, section bands, page heroes and course curriculum panels.
- Align the shared section-heading, button, card and page-hero compositions through the existing design primitives and stylesheet.
- Improve muted-text contrast by mapping Tailwind slate-500 labels to the documented brand slate token.
- Constrain the lesson reading column and keep its supporting sidebar in view on wide layouts, while returning it to normal flow on narrower screens.
- Preserve the current homepage content, learning information architecture, curriculum source data and lesson blocks.

## Verification status

- Production application build completed successfully in the latest Lighthouse workflow.
- Lighthouse currently fails the colour-contrast assertion on slate-500 text. The current branch includes a shared token correction; a new audit is required to confirm it.
- The workflow also reports unused JavaScript and several performance insights as warnings, not as the failing assertion.
- Local browser screenshots, keyboard walkthrough and visual regression checks are still outstanding.
