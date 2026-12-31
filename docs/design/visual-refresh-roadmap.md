# Murshi.dev visual refresh — implementation roadmap

**Tracking document for:** PR [#6 — Once UI visual refresh](https://github.com/murshi-xd/murshi.dev/pull/6)  
**Reference implementation:** [aaadhlll/parwaan, `portfolio-refresh`](https://github.com/aaadhlll/parwaan/tree/portfolio-refresh)  
**Target branch:** `feat/parwaan-inspired-visual-refresh`  
**Status:** Planned, with the initial reference audit started  
**Last updated:** 30 December 2026

> This is the active phase tracker for the visual refresh. Update the checkboxes and status notes as work is completed. A phase is not complete merely because its code exists: its acceptance criteria must also pass.

## 1. Product and design goal

Create a distinctive, polished Murshi.dev experience using the visual qualities shown in the supplied Adhil portfolio screenshots:

- Deep navy surfaces with a fine, restrained technical grid and subtle texture.
- Atmospheric blue lighting and carefully placed gradients rather than flat, disconnected page backgrounds.
- Large editorial headings, readable supporting text, concise metadata and generous vertical rhythm.
- Bespoke diagrams that explain real projects and systems, with clear nodes, connectors, labels and visual grouping.
- Project storytelling that combines the visual, the project summary, **My part**, **Involves**, and a clear case-study link.
- A visually memorable contact/closing section with flowing light.
- A floating, icon-led bottom navigation on mobile, with a clear selected state and theme control.

The goal is to translate the reference's composition and engineering patterns into Murshi.dev's own identity—not to clone Adhil's content, copy his portfolio, or import unrelated functionality.

## 2. Non-negotiable preservation boundaries

- Keep Murshi.dev's brand identity, original logo, typography roles and chosen navy / blue / cyan palette.
- Preserve all existing routes, SEO/AEO metadata, JSON-LD, crawler files and accessible page semantics.
- Preserve the CMS and Supabase-facing data contracts, source mappings, publication states and all course content.
- Preserve the complete phase → module → chapter hierarchy, lesson blocks, diagrams, charts, code, exercises, knowledge checks, search, filters, expansion and navigation.
- Keep content in its existing data/service layer. Presentation components must not hard-code or silently rewrite curriculum or project source data.
- Do not copy Adhil's voice-agent functionality, API calls, personal content or project details. Any ambient visual effect is a separate presentation-only feature.
- Do not add decorative diagrams that misrepresent the underlying system. Every project visual must be grounded in the project's real workflow or architecture.
- Do not modify production `main`, production deployment settings, DNS, secrets, authentication, payments or AI services as part of this visual refresh.
- All implementation work stays on `feat/parwaan-inspired-visual-refresh` and inside PR #6. Do not merge the PR.

## 3. Current baseline

The initial source comparison has been performed against Adhil's `portfolio-refresh` branch and Murshi.dev's PR #6 branch.

| Area | Existing state in PR #6 | Assessment |
|---|---|---|
| Once UI 3.x configuration and providers | Present | Foundation exists; visual system still needs stronger art direction |
| Global background | Grid/gradient treatment is mainly attached to the homepage hero | Incomplete; no equivalent site-wide atmospheric background system |
| Shared navigation | Top navigation with a native mobile disclosure | Works as a starting point; does not match the mobile floating bottom-navigation reference |
| Motion / visual atmosphere | Small reveal and hover treatments | Incomplete; no equivalent site-wide ambient lighting / waveform layer |
| Homepage | Hero architecture illustration and multiple content sections exist | Structure exists; needs a coherent editorial redesign and stronger project storytelling |
| Project cards | Mostly text-led cards and tags | Incomplete; project-specific explanatory visuals and contribution details are missing |
| Project case studies | Routes and case-study foundations exist | Need a visual template and grounded diagrams for each relevant project |
| Learning / courses / lessons | CMS-backed pages and specialist lesson visual components exist | Preserve these; improve presentation without changing content or interactions |
| Mobile composition | Responsive layouts and dropdown menu exist | Needs a deliberate mobile-first review and floating navigation treatment |
| SEO, crawler and metadata work | Integrated from PR #5 | Preserve unchanged during the redesign |

**Baseline CI:** The combined PR #6 head `491a0f6403d3cd77de653d27074a39d12b56c955` passed the repository CI workflow (typecheck, lint, tests and production build). Every subsequent code change must be re-verified. This does not count as visual, responsive or accessibility sign-off.

## 4. Phase tracker

Statuses: **Not started** · **In progress** · **Partially complete** · **Blocked** · **Done**

### Phase 0 — Reference audit and design specification
**Status: In progress**

- [x] Identify Adhil's reference branch and inspect its source tree.
- [x] Inspect the reference root layout and global background composition.
- [x] Inspect the reference header, footer, project composition, VoicePrint and VoiceField implementations.
- [x] Compare the reference component inventory with the current Murshi.dev component inventory.
- [ ] Complete a route-by-route visual inventory: Home, About, Blog, Projects, project details, Learn, course detail, lesson reader, Notes and Resources.
- [ ] Map each reference pattern to a Murshi.dev component or page; mark it as adopt, adapt or intentionally omit.
- [ ] Define approved desktop and mobile layout references before implementation.

**Exit criteria:** Every relevant route and shared pattern has an explicit decision. No implementation begins from an assumption that every Adhil component should be copied.

### Phase 1 — Visual foundation and design tokens
**Status: Partially complete**

- [x] Keep Once UI 3.x as the shared component foundation.
- [x] Keep the canonical brand configuration in `src/once-ui.config.ts`.
- [x] Keep Murshi.dev's existing typography roles and palette.
- [ ] Review and refine the shared design tokens for page, raised surface, subtle border, muted text, accent, glow and focus states.
- [ ] Establish a consistent content grid, maximum reading width, section spacing and responsive gutters.
- [ ] Establish heading, body, label, metadata and code typography scales.
- [ ] Define the visual language for cards, diagrams, pills, dividers and primary/secondary actions.
- [ ] Remove conflicting or duplicated page-level styling where shared tokens should govern the result.

**Likely touchpoints:** `src/once-ui.config.ts`, `src/app/globals.css`, `src/components/ui/`, `docs/design/design-system.md`.

**Exit criteria:** A small set of shared tokens and component contracts controls the visual system; the same element looks consistent across all routes.

### Phase 2 — Site-wide background, atmosphere and motion primitives
**Status: Not started**

- [ ] Build a reusable background layer with the fine grid texture and restrained ambient gradient/glow.
- [ ] Define where the background is global, where it is section-specific and where it must remain absent for readability.
- [ ] Add a lightweight animated waveform / signal texture as an optional decorative primitive inspired by Adhil's VoicePrint.
- [ ] Evaluate a flowing-light canvas/WebGL treatment for the hero or contact section; prefer the least complex implementation that meets the visual target.
- [ ] Pause off-screen animation, keep GPU/CPU use bounded, and provide a CSS/static fallback.
- [ ] Respect `prefers-reduced-motion`; never hide content behind an animation.
- [ ] Ensure theme changes, resize and device pixel ratio do not produce visual artefacts.

**Reference files:** Adhil's `src/app/layout.tsx`, `src/components/home/VoicePrint.tsx`, `src/components/home/VoiceField.tsx` and `src/components/home/VoiceIntro.module.scss`.

**Exit criteria:** The site has one coherent atmospheric language. Effects remain subtle, performant, accessible and do not interfere with reading or interaction.

### Phase 3 — Navigation, page shell and shared compositions
**Status: Partially complete**

- [x] Retain the shared PageLayout, Container, Navbar and Footer foundations.
- [ ] Rework the mobile navigation into a floating bottom pill with icons, selected-route state, accessible labels and theme control.
- [ ] Decide and implement the desktop navigation treatment independently from the mobile treatment.
- [ ] Ensure floating navigation never covers content, lesson controls, cookie UI or browser safe areas.
- [ ] Refine header/footer spacing, surface treatment, blur, border and responsive behaviour.
- [ ] Standardise PageHero, SectionHeading, Section, Button and Card compositions.
- [ ] Check active route, keyboard operation, focus, screen-reader names and touch target sizes.

**Reference files:** Adhil's `src/components/Header.tsx`, `src/components/Header.module.scss` and `src/components/Footer.tsx`. Adapt to Once UI 3.x; do not copy the old 1.x API.

**Exit criteria:** Navigation and page shell are cohesive at desktop and mobile widths and do not obstruct any content or action.

### Phase 4 — Reusable visual storytelling and diagram system
**Status: Not started**

- [ ] Define reusable diagram primitives: node, label, connector, group, status pill, caption and diagram canvas.
- [ ] Support responsive diagram layouts and a controlled horizontal-scroll fallback only when required.
- [ ] Establish visual variants for workflow, architecture, sequence, data movement and metrics.
- [ ] Create a visual-content contract: each diagram must have a title, concise explanation, meaningful labels and accessible text equivalent.
- [ ] Keep source data separate from diagram rendering so diagrams can be edited without rewriting project content.
- [ ] Reuse the existing learning visual components where appropriate; do not duplicate their functionality.

**Initial Murshi.dev diagram candidates (ground each against actual project evidence):**
- [ ] AI agent orchestration and tool execution flow.
- [ ] RAG ingestion → chunking/indexing → retrieval → grounded response flow.
- [ ] Tenant-scoped knowledge and retrieval boundary.
- [ ] Event-driven ingestion/re-indexing flow.
- [ ] Seven-layer PII protection flow.
- [ ] Voice-agent call / transcript / monitoring flow.
- [ ] MLOps training, evaluation and deployment flow.

**Exit criteria:** At least one reusable, accessible diagram system is in place, and all displayed diagrams accurately represent the project they accompany.

### Phase 5 — Homepage redesign
**Status: Partially complete**

- [x] Retain the homepage's real profile, experience, learning-path and project data sources.
- [x] Retain the current AI-system architecture visual as a starting point.
- [ ] Recompose the hero with stronger editorial hierarchy, atmosphere and a balanced visual focal point.
- [ ] Rework section transitions and spacing so the page reads as one designed story.
- [ ] Replace text-only featured project presentation with visual project compositions.
- [ ] Add concise contribution/context metadata where the data supports it.
- [ ] Create a distinctive closing/contact section with the flowing-light visual treatment and clear actions.
- [ ] Review all homepage content for repeated statements, unnecessary density and unclear calls to action.

**Exit criteria:** The homepage feels intentional from the first viewport to the footer, communicates the author's engineering focus and uses visuals to explain—not merely decorate.

### Phase 6 — Projects index and case-study experience
**Status: Partially complete**

- [x] Preserve CMS-backed project records and current project routes.
- [ ] Redesign project cards as visual editorial compositions rather than repeated text panels.
- [ ] Add a project-specific diagram, illustration or verified screenshot for each featured project.
- [ ] Present **My part**, **Involves**, technologies and outcomes using clear hierarchy when the data exists.
- [ ] Create a consistent case-study layout: context/problem, role, workflow/architecture, implementation, evidence/outcomes, trade-offs and links where supported.
- [ ] Make diagrams legible on mobile and provide text alternatives.
- [ ] Do not invent results, metrics, screenshots or project capabilities.

**Reference files:** Adhil's `src/components/home/HomeWork.tsx`, `src/components/home/HomeWork.module.scss` and `src/components/work/WorkPage.module.scss`.

**Exit criteria:** A visitor can understand each featured project's purpose and architecture at a glance, then open a detailed case study without losing context.

### Phase 7 — Learn, course, curriculum and lesson visual alignment
**Status: Partially complete**

- [x] Preserve CMS-backed learning-path, course and lesson readers.
- [x] Preserve specialist components for diagrams, architecture, charts, maths, code, worked examples, knowledge checks and practice.
- [ ] Redesign learning-path cards and the Learn landing page with stronger editorial hierarchy and meaningful visual distinctions.
- [ ] Improve course detail layout and phase/module/chapter navigation without changing the hierarchy or source content.
- [ ] Improve lesson reading width, section rhythm, code/diagram surfaces and supporting navigation.
- [ ] Check interactive knowledge checks, search/filter, expansion and links at mobile sizes.
- [ ] Remove duplicate status/count messaging and visual clutter without removing any source-derived information.
- [ ] Verify that all lesson block types remain supported and editable through the existing content model.

**Exit criteria:** Learning pages share the new design language while retaining every course, source mapping, lesson block, publication state and working interaction.

### Phase 8 — Responsive, accessibility, performance and visual QA
**Status: Not started**

- [ ] Compare reference-inspired target compositions against real browser screenshots at 320, 375, 430, 768, 1024, 1280 and 1440px.
- [ ] Check homepage, project index, one detailed case study, Learn, course detail and a representative lesson.
- [ ] Check mobile safe areas, bottom navigation overlap, touch targets and scroll behaviour.
- [ ] Check keyboard-only navigation, visible focus, semantic landmarks, accessible names and contrast.
- [ ] Check screen-reader output for navigation, project diagrams and learning interactions.
- [ ] Check 200% zoom/reflow and horizontal overflow.
- [ ] Check reduced-motion mode and static fallbacks.
- [ ] Check image optimisation, font loading, layout shifts, long-running animation and off-screen work.
- [ ] Run typecheck, lint, unit/component tests and production build.
- [ ] Add or update visual regression and interaction tests for changed components.

**Exit criteria:** No critical visual, responsive, accessibility, interaction or performance regressions. CI is green on the final PR head and manual review has been recorded.

### Phase 9 — PR review and completion
**Status: Not started**

- [ ] Update screenshots and a concise visual review summary in PR #6.
- [ ] Ensure the PR description accurately lists completed and outstanding work.
- [ ] Confirm SEO/AEO files and structured data from PR #5 remain intact.
- [ ] Confirm curriculum/CMS data and all protected product functionality remain unchanged.
- [ ] Confirm no production deployment, DNS or environment configuration was modified.
- [ ] Keep PR #6 open and in draft until the owner has reviewed the visual result.
- [ ] Obtain explicit approval before any merge or production deployment.

**Exit criteria:** The owner approves the rendered design and the final checks pass. This roadmap does not authorise merging or deployment.

## 5. Working order and change discipline

Execute phases in dependency order. Phases 4–7 may overlap only after the shared visual foundation and component contracts are stable. Do not start by rewriting every page independently.

For each implementation batch:

1. State the phase and exact scope before editing.
2. Inspect the existing page, data model and component contracts.
3. Implement on the PR #6 feature branch only.
4. Run targeted tests and the full CI workflow when appropriate.
5. Review browser screenshots at desktop and mobile widths.
6. Update this tracker with completed tasks, evidence and remaining work.
7. Keep the PR draft; do not merge or deploy production.

## 6. Reference-to-Murshi.dev mapping

| Adhil reference pattern | Murshi.dev adaptation |
|---|---|
| Fine grid and subtle page atmosphere | Global/section background primitives using Murshi navy, blue and cyan |
| VoicePrint animated dot waveform | Optional ambient signal texture; decorative only |
| VoiceField flowing light | Optional hero/contact atmosphere; no voice-agent behaviour |
| Large editorial project layouts | Project cards and case studies backed by Murshi.dev project records |
| `My part` and `Involves` project facts | Contribution and technology metadata only where verified |
| Past enquiry → agent → CRM diagram | Real agent, RAG, data-ingestion and privacy diagrams |
| Floating bottom navigation | Mobile-first route-aware navigation adapted to Murshi.dev's pages |
| Closing light-wave contact area | Murshi.dev contact section with its own copy and links |

## 7. Session handoff

When continuing work, start by reading this file and reporting:

- Current phase and status.
- The last completed checklist items and the commit that contains them.
- The next smallest implementation batch.
- Tests and screenshot evidence available.
- Any blocker or decision needed.

Do not mark a phase complete from code presence alone. Update this document in the same PR branch as the implementation it tracks.
