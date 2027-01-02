# Product roadmap

## Promise
Think like an engineer. Build with AI. Help developers understand systems, make sound decisions and build intelligent technology.

## Editorial pillars
- AI Engineering — 35%
- Production Software Engineering — 25%
- AI-Assisted Development — 20%
- System Design and Architecture — 15%
- Cloud and DevOps — 5%

## Public information architecture
- Home is personal-brand-first: identity, professional background, experience, engineering approach, platform mission, four learning paths, selected work and credentials.
- Learn is the single learning hub. The four paths contain their relevant course outlines and lessons; there is no separate course catalogue landing page.
- Blog is the home for Engineering Notes.
- Resources are reached from the Learn page rather than primary navigation.
- Projects lists selected work and links to evidence-based case studies for projects with reviewed detail.
- About is a section on Home, not a duplicate standalone page.

## Phases
1. **Engineering foundation:** audit, framework, design tokens, reusable components, docs, linting and tests.
2. **Personal website and public content:** Home, Learn, Blog, Projects and Contact; preserve the original portfolio until migration parity is reviewed.
3. **Learning experience:** course discovery within learning paths, modules, lessons and progress-ready structured content.
4. **Backend and identity:** only after approval; evaluate Supabase Auth, PostgreSQL, RLS, storage, enrolments and progress.
5. **AI learning support:** only after approval and reliable content, permissions and retrieval foundations; include citations, evaluations, injection controls, privacy and escalation.
6. **Production readiness:** security, accessibility, performance, SEO, observability, recovery and E2E testing.

## Current status
- Phase 0 audit and Phase 1 platform foundation are implemented in the open feature-branch PR.
- The personal-brand-first homepage, shared learning section and original portfolio visual language are implemented on the feature branch.
- Brand strategy, brand guidelines, messaging, design tokens, typography and motion standards are documented.
- Homepage spacing, card alignment, tablet/mobile breakpoints, navigation touch targets and reduced-motion handling have received a responsive CSS refinement.
- Background hierarchy is standardised to primary navy `#10151F`, alternate section/standard surface `#151E2B`, and raised surface `#1B2636`; large blue washes and one-off near-black panels are reduced. Automated tests cover the skip link, main landmark, named primary/footer navigation and native mobile disclosure semantics. A real keyboard-only, screen-reader and physical-device walkthrough is still outstanding.
- Four shared learning paths are defined in validated structured content and reused on Home and Learn.
- Learn now shows the intended audience, outcomes and topics for each path, with course and draft-lesson counts derived from validated content rather than hard-coded claims.
- The Blog has an editorial landing page and four writing themes; it explicitly shows that no articles are published yet.
- Homepage `Person` structured data connects the visible professional identity to public profiles and education. No unverified qualifications or claims are included.
- Primary text colour contrast against the brand navy has been calculated for the core palette; individual component states and all page combinations still need a full visual contrast audit.
- CI passes TypeScript, ESLint, Vitest and the production build. Lighthouse/Core Web Vitals have not yet been measured.
- The Projects index now links to a statically generated case study for each project with enough public evidence. The list is in `src/content/projects.ts`.
- Case studies are written from public repository artefacts. They include architecture, approach, evidence and limitations; no unsupported performance or business-impact metrics are claimed.
- The NYC Taxi case study explicitly records inconsistent model-winner statements in the source README rather than presenting an unverified winner.
- The AI Engineering Foundations course outline is in development and its eight lesson previews remain draft; Learn reports this state, lesson pages show a draft notice and no-index metadata, and no enrolment or progress tracking is enabled.
- Blog article detail routes and publication data should be introduced when the first reviewed article is ready, not as empty placeholder routes.
- The legacy portfolio page is kept in the repository; its address redirects to `/`.
- There is no database, learner identity, payment or AI integration.
