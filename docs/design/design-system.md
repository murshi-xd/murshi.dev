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

| Token                       | Value        | Usage                                                    |
| --------------------------- | ------------ | -------------------------------------------------------- |
| `--color-brand-navy`        | `#090B10`    | Page background (near-black with a cool tint)            |
| `--color-brand-blue`        | `#2563EB`    | Brand accent, glows and fills                            |
| `--color-brand-blue-bright` | `#7CA8FF`    | Diagram lines, icons, stops and glows; not text          |
| `--color-brand-cyan`        | `#22D3EE`    | Focus ring and limited technical accents                 |
| `--color-brand-off-white`   | `#FFFFFF`    | Headings, links and controls                             |
| `--color-ink-medium`        | `#E0E0E0`    | Body text, everywhere                                    |
| `--color-ink-weak`          | `#B2B2B2`    | Small supporting text: dates, captions, counts, levels   |
| `--color-section-alt`       | `#0D1017`    | Alternate section background on pages not yet redesigned |
| `--color-surface`           | `#11141C`    | Standard cards and grouped panels                        |
| `--color-surface-raised`    | `#171B25`    | Elevated cards and callouts                              |
| `--color-border`            | white at 10% | Hairlines and card edges                                 |

The page is one near-black field. Separate content with space and hairlines rather than with alternating section bands. Blue appears as light: a soft glow behind the top of the page with a much fainter, still wash that carries on down the body and fades out, diagram lines, and highlights. Against the page background the text colours have these approximate WCAG contrast ratios: white 19.7:1, body text 14.9:1, supporting text 9.3:1, bright blue 8.3:1 and cyan 10.9:1. The primary blue `#2563EB` is for fills and glows, not small text (approximately 3.8:1); The homepage results sit on a soft blue glow, and their large numbers, the one exception to the next rule, fade from white to bright blue. Text is white or neutral grey, never blue: a link is white and medium or semibold with an arrow, or underlined where it sits in running text or has no arrow.

Project pictures are the one place with a light surface: a soft wash with white frosted cards and dark ink `#0E1838` for labels. Each picture takes one of seven tones (blue, sky, violet, mint, rose, amber, coral); a tone sets the wash and the accent colour of the connectors. Those colours are set in `src/components/projects/cover-parts.tsx` and belong to the pictures only.

## Layout and spacing

- Main content maximum width: 77.5rem (1240px) inside 1.5rem side padding, on every page.
- Section spacing: `clamp(4.5rem, 9vw, 8rem)` top and bottom, 3.5rem up to 720px wide. No borders or background bands between sections.
- The site bar is 84px tall on desktop and 72px on small screens, and the page scrolls underneath it.
- Section headings are `clamp(2rem, 4vw, 3.25rem)`, weight 600, with one supporting line at 1.25rem in the secondary text colour. The opening heading of a page that uses `SectionHead`, a case study included, is larger, `clamp(2.5rem, 5.6vw, 4.5rem)`; a course's is `clamp(2.5rem, 5.2vw, 4.25rem)`, and a lesson's or an article's `clamp(2.25rem, 4.6vw, 3.75rem)`. Up to 720px wide, section headings are 1.75rem, the homepage title 2.5rem, its closing heading 2rem and the result figures 3rem; reading text stays about 17px.
- Avoid long line lengths for body text; paragraphs stay under roughly 44rem.

## Shape language

- Buttons, the floating menu, filter controls and tags: fully rounded.
- Pictures and picture frames: 1rem radius.
- Lists and rows are open, divided by hairlines, rather than boxed into cards.
- Do not put a border and a background on every group of content.

## Site bar

- A centred floating pill, with nothing either side of it, holding the logo mark (home) and the destinations, each with an icon. The current section is marked with `aria-current="page"`.
- Up to 900px wide the same menu floats at the bottom of the screen as icons: each link keeps its name for assistive technology, and targets are at least 44px. There is no second menu and nothing to open.
- At that width the cookie panel sits above the menu.
- The logo mark is always `public/portfolio/murshi-mark.png`.
- Every destination in the menu puts its heading at the same height, whether it opens a page or jumps to a homepage section: `--opening-top` in `globals.css`. The last homepage section fills the window together with the footer (`--footer-height`), so the jump to it always reaches it. Smaller jumps within a page, to a course phase or a resource topic, stop just below the bar (`--jump-top`). A new page opens at its top without gliding, through `data-scroll-behavior` on `<html>`; jumps within a page glide.
- The footer shares the page's background and has no line above it; the last section's glow and lines fade out before it.

## Diagram theme

The site's own motif is flowing light: broad, soft sheets in the logo's blue and cyan that lie almost flat, each with one soft streak through its middle. No fine line bundles, no dot grids and no right-angled routes, anywhere. Every pattern is made by `flow.ts` in `src/components/shared/`, so they stay one family. It belongs to page openings, the first and last homepage sections, and the drawings; a heading within a page has no pattern beside it.

- `FlowField` draws it moving, as the background of the first and last homepage sections only.
- `SectionHead` draws a still version beside each section heading and beside the opening heading of an inner page, fading towards the text. It is hidden below 720px.
- A heading has no small label above it, on any page: the heading opens the section by itself.

## Type scale and measures

Sizes come from the `--text-*` tokens in `globals.css` (`display`, `title`, `heading`, `subtitle`, `subheading`, `lead`, `large`, `body`, `base`, `small`, `caption`, `micro`, `tiny`), and running text is held to `--measure` (42rem) or `--measure-narrow` (34rem). Use a token, not a new number. Everything starts on one left edge: headings, text, pictures, and the text under a picture. Nothing is centred.

## Pictures

Project pictures and lesson diagrams share one look: a soft flowing wash in one tone, a few large white frosted cards, dark ink, blue curved wires with white-ringed dots, pill labels. No dot grids, no right-angle routes. Lesson diagrams take their values from the `--picture-*` tokens; see `docs/content/lesson-visuals.md`.

The moving background (`FlowField`) is six broad sheets of light, neighbours leaning opposite ways so their streaks cross, that run from the logo's blue (`#2563eb`) to its cyan (`#22d3ee`), each with one soft streak through its middle so the light fades above and below it. Each sheet is wider than the space to the next, so their light overlaps and no dark band shows between them, and each follows its own long wave with a shorter one riding on it, so the streaks draw near and apart like the lines of a voice. It is drawn in two layers: the glow, blurred in the stylesheet until no drawn line shows, and the streaks over it, which are only softened so they stay clear. The swing is reduced on narrow screens. The sheets do not cross themselves and nothing in them is a sharp line; many fine lines read as busy.

## Components

- Navbar and Footer own the shared brand shell. The footer is one small line at every width: the copyright, Resources and Cookies, and GitHub, LinkedIn and email icons. It doesn't repeat the menu. The Author page is reached from articles.
- `src/components/shared/page.module.css` is the page language every page shares: the `.page` wrapper (text colours and resets), the content width, section spacing, text links, the back link, the status label and tags, plus two layouts: `.split` (a heading on the left and its content on the right under a hairline, one column on narrow screens) and `.solo` (a page that is a single short message, such as the not-found and error pages). Wrap a page in `.page` and take these from there rather than restyling them.
- `src/components/shared/reading.module.css` is the reading layout a lesson and an article share: the opening (way back, a line of facts, title, introduction), the two columns, the text blocks at a reading width, notes, references and the side column. Change it there and both change together.
- `SectionHead` (in `src/components/shared/`) owns the heading and supporting line, and draws the flowing lines only when given a `motif`, which page openings do. It renders an `h2` for a section and an `h1` when it opens a page.
- Homepage sections live in `src/components/home/`, styled by `home.module.css`.
- Project pieces live in `src/components/projects/`, styled by `projects.module.css`: `ProjectCover` (a project's picture), `ProjectCard` (a picture, a title, a line and one link, covering the whole card, used on Home, Projects and at the end of a case study) and `CaseStudy`.
- A card's title and line are short enough for two lines each; they are in `cardTexts` in `src/content/projects.ts`. The link is “Read case study”, or “View repository” for a project with no study. Technologies and the repository of a studied project are on its case study, not the card.
- Each project picture is one file in `src/components/projects/covers/`, drawn from the pieces in `cover-parts.tsx` (frosted cards, chips, wires) and registered by slug in `ProjectCover`. A project without a picture gets its technologies joined in a line: at most four, and fewer when the words are long, so the row always fits. Pictures show structure only and never a result that is not verified; every word in one must be supported by the project's content.
- The Learn page is laid out in `src/app/learn/page.tsx` and styled by `src/components/learn/learn.module.css`.
- Course pieces live in `src/components/courses/`, styled by `course.module.css`: `CurriculumExplorer` (the outline as a route, with its search and filter).
- Lesson pieces live in `src/components/learning/`: `LessonView` lays a lesson out with the shared reading layout, and `lesson.module.css` styles only its previous and next links; the figures inside a lesson (diagrams, walkthroughs, checks) are styled by `LessonVisuals.module.css`, whose class names are global because lesson content refers to them. A code sample's styles are in `LessonCodeBlock.module.css`, loaded by `LessonCodeBlock` itself, so an article can show code without loading the other figure styles.
- Blog pieces live in `src/components/blog/`, styled by `blog.module.css`: `ArticleList` (the rows on the Blog page, or its empty state) and `ArticleView` (an article, laid out with the shared reading layout).
- The About page keeps a name card, with a photo, in view at the side while its introduction, journey, skills and editorial approach scroll; up to 960px wide the card opens the page instead and its jump links are left out.
- The Resources, About and Cookie notice pages are laid out in their own `page.tsx`, each with a small stylesheet for what is its own: `src/components/resources/resources.module.css`, `src/components/about/about.module.css` and `src/components/analytics/cookies.module.css`.
- `EmailButton` (in `src/components/contact/`) is the “Email me” link in the homepage's last section. The address is in `src/content/contact.ts`.
- `Journey` is the filterable timeline of work, studies and certificates. Each entry is a dot on the line, the title with its date at the far side (under the title up to 720px), who it was with, then its points as bullets.
- `Button` (in `src/components/ui/`) is the pill as a real button, for actions; links that look the same take the `brand-button` classes directly. Variants: primary (light fill, dark text), secondary (dark glass) and ghost. It does not submit a form unless it is given `type="submit"`.
- `CookieSettingsButton` takes a `className`, and is used on the cookie notice, which the footer links to.
- Reveal is progressive enhancement and must respect reduced motion.
- Prefer semantic links for navigation and buttons for actions.

## Interaction

- Hover states are subtle and do not convey essential information alone.
- Focus indicators remain visible on keyboard navigation.
- Primary controls have clear text labels and a minimum 44px target where they are intended for touch.
- The small-screen menu is plain links, always in view; focused content is kept clear of it with `scroll-padding-bottom`.
- Avoid automatic carousels, scroll hijacking and decorative animation that competes with reading.

## Homepage quality rules

- The hero must lead with Muhammed's name, the primary brand statement and a clear description of his engineering practice.
- Keep the four-layer picture as a supporting explanation, not a replacement for personal identity. Its labels are real text beside the drawing.
- The About section is a short introduction, the current role and a link to the About page. The journey, skills and further background are on that page. The journey holds work, studies and certificates, each under its own heading, and can be filtered. Up to 720px wide it starts with the three latest jobs, and “Show all” or a filter opens the rest.
- The platform purpose and four learning paths remain in one homepage section. Each path shows its topics as a route of four steps; up to 720px wide it is only its title, level and link, as the Learn page has the full version.
- The first project is shown wide, with its picture beside the words; the rest sit two across.
- Use one shared content width and consistent horizontal alignment across sections.
- Secondary body and metadata text must remain legible on mobile; avoid text below 14px where it carries meaning.
- The words inside a project picture scale with the picture, so on a phone or in a two-across card they are smaller than 14px. They illustrate; the meaning is carried by the picture's one-sentence description and by the text beside it, so nothing may be said only inside a picture.

## Projects and case studies

- The Projects page opens with the heading and supporting line beside the flowing lines, then lists every project with its picture: the first wide, the rest two across. The list is the end of the page; nothing follows it.
- A card whose project has a case study opens it from anywhere on the card, through the single “Read case study” link. A card with nothing to open does not lift on hover.
- A case study opens in one column: the title and line its card shows, then one button to the source code, with the flowing lines beside them and the project's picture across the full width beneath. The longer introduction and the technologies, as a plain line of text, are in “What the project brings together”. There are no tags in the opening.
- Each part of a study is a two-column row: heading on the left (held in view while the part scrolls), content on the right. Rows are divided by hairlines.
- The approach is a line of steps; the system design is a stack of plates joined like the pictures; evidence is a ticked list, followed by the scope and limitations as a quiet note.
- A study closes on the takeaway, then offers the next two case studies.

## Learn, courses and lessons

- The Learn page opens like the Projects page, then draws the four paths as lines leaving one trunk: each path is a single link with its title, level, description and status on the left and its key areas as stops along a line on the right. Each path keeps its own tone (blue, sky, violet, mint), as on the homepage.
- A course page opens with the way back, the title, description and status, with the same soft sheets of light beside them as other page openings (`FlowMotif`). The chapter list shows each chapter’s name only, with an arrow on those that can be read; summaries are still searched.
- The course outline is a route. A phone shows the search and the phases; the chapter filter and the expand and collapse buttons are for wider screens. Phases are numbered stops on the main line; opening a stop lights it and shows its modules on a branch that leaves the line; opening a module shows its chapters. A closed stop previews its modules as small marks. Chapters sit in a grid, two across where there is room, so a chapter keeps its place when its notes are opened. A chapter's mark is hollow while it is planned and filled once its lesson can be read, and only then is its title a link; the whole row is then the target.
- “Jump to phase” is the same route in miniature: held in view beside the outline on wide screens only. A stop in it is lit while its phase is open.
- Search, the chapter filter, and expand and collapse sit in one row above the route. They change what the route shows, never its wording.
- A lesson keeps its text to a reading width of about 44rem; diagrams, walkthroughs, code and checks run wider in the same column. What the lesson covers and the course outline link stay in view at the side on wide screens, scrolling on their own if the window is too short to show them all, and follow the text on narrow ones.
- Lesson figures sit on near-black panels in the site's blues, each opening with a quiet label. Charts, diagrams and images share one plate (a hairline edge and a faint glow from one corner); walkthroughs, checks, architecture figures and code keep their own panels in the same tones. Text set in a figure is 12px or larger; figure headings, captions and the running text of walkthroughs and checks are 14px or larger, while labels and short descriptions inside a diagram are 12 to 13px. The one exception is the interactive diagram: the labels on its connecting lines are 10px so they fit between two boxes, and the whole diagram is scaled to fit its frame, so nothing may be said only inside one.

## Blog, Resources, Author, Cookie notice and error pages

- The Blog page opens like Learn and Projects. The rest of the page is the list: rows under hairlines, not cards: what the article is (its category, and “Draft for review” in amber while it is one), its title, its summary, three tags and who wrote it on the left, and one “Read article” link on the right; the whole row is the target, and a stop on the hairline lights when the row is pointed at. With nothing published, the same place says so and points to Learn and Projects.
- An article uses the same reading layout as a lesson: the way back, a line of facts (its status, category, author and reading time), the title and summary; then the text at a reading width with code running wider, and “On this page” and “Article details” kept in view at the side on wide screens. “On this page” lists the article's headings as stops down a line, each a link to its heading. The direct answer opens the text as a quiet panel; questions, sources and “Continue learning” close it, each under a hairline.
- Resources opens like Learn and Projects, then offers one pill for each collection that jumps to it. Each collection is a split row: its icon, title and description stay in view on the left on wide screens while its references scroll on the right, one row per reference with “Open official resource” at the end; the whole row is the target.
- The Author page opens like Learn and Projects, sets “Editorial approach” as a split row with the three profile links, then draws experience and education as stops on a line in the same layout as the journey on the homepage, with the date under the title.
- The Cookie notice sets each of its four parts as a split row: the heading on the left, the text at a reading width on the right. “Cookie settings” is a secondary pill where the choice is explained.
- The not-found and error pages are one short message each, centred in the page's height, with the flowing lines beside it and two pills: the main action first. The last-resort error page (`global-error.tsx`) cannot use the site's stylesheet, so it carries the same colours and pills in its own few lines of CSS.

## Contact

- There is nothing to fill in: “Email me” opens a new message in the visitor's own email app.
- The homepage ends with “Email me”, LinkedIn and GitHub centred under its closing line. There is no separate Contact page: `/contact` redirects to that section.

## Responsive behaviour

- One-column content on small screens.
- Two-column grids where cards remain readable.
- Long navigation must not overflow; the links become icons up to 900px wide.
- Test at 320px, 375px, 768px, 1024px and 1440px widths.

## Source of truth

Keep design tokens in `src/app/globals.css`, reusable primitives in `src/components/ui/`, and shared page chrome in `src/components/layout/`. Update this document whenever a shared token or component contract changes.

## Learn and Blog content presentation

- Learn is the only primary learning destination and uses the shared `learningPaths` content model.
- Every learning path presents its title, level, description, key areas and current material status.
- Course and lesson counts are derived from the validated course and lesson sources; never hard-code them in page copy.
- Distinguish published courses, courses in development and draft lesson previews. Never imply draft content is a published course.
- Resources remain a secondary action within Learn, not a primary navigation item.
- Blog shows the articles that exist: those published in the content system, or, where no content system is configured (local development and tests), the sample drafts, each labelled “Draft for review” and kept out of search engines. It must not show invented articles, dates or publication links.
- An address that is not an article answers with the not-found page.

## Accessibility verification boundary

Automated component tests currently verify the skip link, a single main landmark, named primary/footer navigation and that one menu serves every width. The implementation also provides global visible focus styling, semantic page landmarks, reduced-motion support and touch-sized menu links.

These code-level checks do not constitute a complete accessibility audit. Before release, perform keyboard-only navigation on desktop and mobile, screen-reader walkthroughs (VoiceOver and at least one desktop screen reader), zoom/reflow checks, colour-contrast checks for actual rendered component states, and reduced-motion interaction testing.
