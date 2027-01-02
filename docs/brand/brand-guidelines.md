# Murshi.dev brand guidelines

## Name and tagline
- Brand name: **Murshi.dev** (wordmark styling may use lowercase `murshi.dev`).
- Personal name: **Muhammed Murshid**.
- Primary tagline: **Think like an engineer. Build with AI.**
- Supporting statement: **Understand systems. Make decisions. Build intelligent technology.**

Do not change the spelling, punctuation or core tagline without an explicit brand decision.

## Logo
- Use the original `public/portfolio/murshi-mark.png` symbol with the Murshi.dev wordmark.
- Preserve its aspect ratio and transparent background.
- Do not redraw it with a generic icon, apply filters, stretch it or add effects that change its identity.
- Maintain clear space around the mark and use a size that remains legible on mobile.
- When the symbol is used without the wordmark, provide an accessible name on the containing link.

## Official colour palette
| Token | Value | Role |
|---|---|---|
| Brand near-black | `#090B10` | Primary page background |
| Electric blue | `#2563EB` | Primary brand accent, glows and fills |
| White | `#FFFFFF` | Headings, links and controls |
| Soft white | `#E0E0E0` | Body text |
| Grey | `#B2B2B2` | Dates, captions and other small supporting text |
| Supporting cyan | `#22D3EE` | Small technical highlights, focus and signal accents |
| Bright blue | `#7CA8FF` | Icons, diagram lines and highlights; not text |
| Surface | `#11141C` | Standard surfaces |
| Raised surface | `#171B25` | Elevated surfaces |

Use semantic CSS tokens from `src/app/globals.css`. Cyan supports the electric-blue identity; it must not compete as a second primary brand colour. Do not introduce one-off colours in components. The drawn project pictures are the exception: their seven light washes, accent colours and ink colours are defined with the pictures in `src/components/projects/cover-parts.tsx`.

## Typography
- Geist: headings, body copy, forms and interface text.
- Geist Mono: code and structured metadata.
- Noto Sans Malayalam may be introduced when Malayalam content is published.

Use the scale and responsive rules in `docs/design/typography.md`.

## Layout and visual language
- Editorial dark-tech, not generic neon cyberpunk.
- Use generous but controlled whitespace and strong content hierarchy.
- Use asymmetric layouts where they support the story.
- Keep the page one near-black field. Create rhythm with space, large headings and hairlines rather than alternating section bands or rows of bordered cards.
- The site's own motif is flowing light: broad, soft sheets in the logo's blue and cyan, lying almost flat. No fine line bundles, no dot grids, no right-angled routes. Use it beside headings and, moving, behind the first and last homepage sections.
- Each project has a drawn picture of how it works, on a soft light wash with a 1rem radius. The pictures show structure, not results. A case study opens with its project's picture.
- Primary actions are pill-shaped; secondary actions remain visually quieter.
- Use architecture diagrams, real product evidence and technical artefacts where they clarify meaning.

## Imagery
- Prefer authentic portraits, original diagrams, screenshots and project-specific artefacts.
- Use a personally approved portrait for the homepage when the source asset is available.
- Do not use stock or AI-generated people as a substitute for Muhammed's portrait.
- Do not create fake product screenshots, customer data or architecture claims.
- Remove or anonymise private, clinical and customer information before publishing any project image.

## Voice
Use the rules in `docs/brand/voice-and-messaging.md`.

## Consistency
The logo, colours, typography, button treatment, spacing, focus states and motion rules must be shared across Home, Learn, Blog, Projects and future pages.
