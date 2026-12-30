# Murshi.dev visual system — Once UI integration

## Goal

Build Murshi.dev's visual experience on a real, centralised component and theme system rather than relying on another layer of page-wide CSS overrides.

Once UI is the shared engineering foundation. Murshi.dev keeps its own identity, information architecture, voice, editorial compositions and learning experience. The goal is not to copy Parwaan's appearance.

Reference repository: https://github.com/aaadhlll/parwaan/tree/portfolio-refresh

## Reference lessons

The useful reference is architectural:
- a central theme configuration rather than scattered visual decisions;
- reusable components for typography, layout and common controls;
- deliberate page compositions built on those shared primitives;
- design-system consistency across navigation, content and interactive surfaces.

Parwaan uses the older Once UI 1.x API. Murshi.dev uses the current Once UI 3.x API. Do not copy 1.x components, configuration keys or provider setup into this implementation.

## Murshi.dev brand decisions

Retain the Murshi.dev identity:
- Navy `#10151F` page background.
- Electric blue `#2563EB` brand seed.
- Cyan `#22D3EE` accent seed.
- Slate `#94A3B8` neutral seed.
- Off-white `#F8FAFC` primary text.
- Bright blue `#60A5FA` supporting text/illustration accent.
- Standard panel surface `#151E2B`.
- Original `/portfolio/murshi-mark.png` mark.
- Space Grotesk headings, Inter body/labels and JetBrains Mono code.

These values are configured centrally in `src/once-ui.config.ts`. Avoid creating a parallel token system in CSS.

## Architecture

- `src/once-ui.config.ts` uses `defineConfig` from `@once-ui-system/core/config`.
- Once UI Core supplies the bundled base styles and token exports; a separate Foundations dependency is not required for this Next.js app.
- The core Tailwind v4 adapter is loaded alongside the existing Tailwind v4 setup.
- `ThemeInit` initialises the configured theme before the page is rendered.
- A shared Providers component composes `LayoutProvider`, `ThemeProvider`, `DataThemeProvider`, `ToastProvider` and `IconProvider`.
- The existing Next.js font roles are registered through Once UI's semantic font variables.
- Shared Murshi.dev components wrap Once UI primitives while retaining the site's accessible structure and page-specific class contracts.
- Custom CSS remains for unique art direction, responsive compositions and the homepage's system architecture illustration.

## Component migration

The shared foundations are built from Once UI:
- layout: `Column`, `Row` and shared layout primitives;
- typography: `Heading` and `Text`;
- actions: Once UI `Button` exposed through the Murshi.dev Button wrapper;
- surfaces: shared `Card` wrapper;
- page compositions: `Container`, `PageHero`, `SectionHeading`, `Section`, `PageLayout` and `Navbar`.

Page-specific compositions remain custom where they carry unique meaning. Do not turn every visual element into a generic design-system component.

## Learning experience and preservation boundary

Learning remains a core product, not a portfolio section:
- preserve all routes and the phase → module → chapter hierarchy;
- preserve every course, module, chapter, supporting item, lesson block and publication state;
- preserve course filtering, search, expansion, navigation and lesson interactions;
- preserve source-to-course mappings and existing CMS/data contracts;
- keep lesson content readable, with diagrams, code, sidebars and exercises responsive;
- do not reinterpret planned outlines or draft lessons as published content.

This PR is a presentation-system refactor. It must not change curriculum source data, Supabase records, authentication, payments, AI services or production environment configuration.

## Responsive and accessibility requirements

Check at 320px, 375px, 768px, 1024px and 1440px:
- floating navigation alignment and mobile disclosure;
- hero hierarchy and primary actions;
- Learn/course cards and curriculum expansion/search/filter interactions;
- course detail and lesson reader layouts;
- diagram and code overflow;
- sidebar placement and reading width.

Also run keyboard-only checks, visible focus checks, screen-reader walkthroughs, zoom/reflow checks, contrast checks on rendered states and reduced-motion checks. An automated accessibility score does not replace these manual reviews.

## Verification status

The current branch introduces Once UI packages, theme configuration, providers and the first shared-component migrations. Typecheck, lint, tests, production build, browser screenshots, keyboard checks and responsive visual comparison must be run against the final branch head before the PR is considered ready. Do not mark the PR ready or merge it until those checks and the preview review are complete.
