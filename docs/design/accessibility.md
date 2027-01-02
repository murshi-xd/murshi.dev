# Murshi.dev accessibility checklist

## Implemented foundations
- Each page uses a shared page layout with a skip-to-content link and one `main` landmark.
- Primary and footer navigation have accessible names.
- One main navigation serves every width; on small screens it shows icons, and each link keeps its text as its accessible name.
- Visible focus styling is provided globally.
- Images that are decorative are hidden from assistive technology; meaningful images require meaningful alternative text. Each project picture is an SVG with `role="img"` and a one-sentence description of what it shows.
- A project card that opens a case study has one link to the case study, “Read case study”, stretched over the card; one with only a repository has “View repository” the same way. The picture is not a second link, so keyboard and screen-reader users meet each destination once.
- The approach steps and system-design plates in a case study are ordered lists with `role="list"`, so they are still announced as lists in Safari, which drops list semantics when markers are hidden.
- The course outline is an ordered list of phases, each holding an ordered list of modules and then of chapters, all with `role="list"`. A phase or module opens with a button that states `aria-expanded`; its number, name, summary and counts are read as its name. The small drawing beside a course title and the preview marks on a closed phase are hidden from assistive technology.
- Whether a chapter can be read is said in words (“Lesson available” or “Lesson content not yet available”) as well as shown by its mark, and only a readable chapter is a link.
- On the Learn page each path is one link. The lesson page has one `h1`, an article named “Lesson content”, and previous and next links named with the lesson they lead to. Every list on these pages whose markers are drawn in CSS keeps `role="list"`.
- Every page opens with a header and a single `h1`; it is not a separately named region, as the older page opening was.
- A row in the list of articles has one link, “Read article”, stretched over the row and described by the article's title, so a list of links reads as “Read article, How to Design…” and not the same words three times. A resource row has one link too, named “Open official resource:” and the resource.
- An article has one `h1`, a contents list named “Article contents” whose links lead to the headings they name, and closing sections named by their headings. A heading reached from the contents, like a collection reached from a jump link on Resources, stops below the site bar, not under it: the page's own `scroll-padding-top` does that, so these pages add no offset of their own.
- On Resources the jump links are a navigation region named by the line above them, and each collection is a region named by its heading. Links that leave the site open in a new tab with `rel="noopener noreferrer"` and carry an arrow that is hidden from assistive technology.
- Experience on the Author page is an ordered list and education a plain one, both with `role="list"`; each part of the cookie notice is a region named by its heading.
- “Try again” on the error page and “Cookie settings” are real buttons; the other actions on those pages are links.
- Where links sit in a list that scrolls (the phase row and “Jump to phase”), the focus ring is drawn inside the link so it is not cut off. The search field and the chapter filter show focus with a brighter edge, and keep an outline for forced-colours themes.
- A chapter that can be read and a lesson reference are each at least 44px tall to touch.
- “Email me” is a real `mailto:` link, so it works without the page's script.
- Scroll reveal content remains visible when JavaScript, IntersectionObserver or reduced-motion preferences prevent animation.
- Reduced-motion preferences are respected in the shared motion layer.
- Menu links and primary interactions use touch-friendly target sizing.
- Automated tests cover the skip link, main landmark, named navigation regions and native mobile disclosure structure.

## Colour contrast
The core palette has the following approximate contrast ratios against the page background `#090B10`:
| Foreground | Ratio |
|---|---:|
| White `#FFFFFF` | 19.7:1 |
| Body text `#E0E0E0` | 14.9:1 |
| Bright blue `#7CA8FF` | 8.3:1 |
| Supporting text `#B2B2B2` | 9.3:1 |
| Cyan `#22D3EE` | 10.9:1 |
| Electric blue `#2563EB` | 3.8:1 |

Use electric blue primarily for fills and decorative accents on dark backgrounds. Text is white or neutral grey, not blue. Contrast ratios for buttons and text must be checked against their actual rendered background combinations.

## Release audit still required
- Navigate all pages using keyboard only, including the menu, project links, course/lesson navigation and all expanded details.
- Check focus order and ensure focus is not hidden behind the sticky navigation.
- Test with VoiceOver on iOS/macOS and a desktop screen reader such as NVDA.
- Check text resizing and reflow at 200% zoom and 320 CSS-pixel width.
- Inspect contrast for real components, hover, focus, disabled and status states.
- Confirm reduced-motion behaviour on physical devices.
- Review accessible names and link purposes for all icon-only and external links.
- Run an automated browser accessibility scan in the final browser QA pass.

Automated unit/component tests do not replace this manual audit.
