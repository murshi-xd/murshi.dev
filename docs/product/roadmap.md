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
- Projects and Contact remain distinct destinations.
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
- The hero leads with Muhammed Murshid’s name and role; a personally approved portrait remains a separate content-asset decision.
- Four shared learning paths are defined in validated structured content and reused on Home and Learn.
- The course outline and eight lessons remain draft/in-development; no enrolment or progress tracking is enabled.
- The legacy portfolio remains available at `/portfolio/index.html`.
- There is no database, learner identity, payment or AI integration.
