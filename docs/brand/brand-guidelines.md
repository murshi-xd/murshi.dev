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
| Brand navy | `#10151F` | Primary page background |
| Electric blue | `#2563EB` | Primary brand accent, CTA and links |
| Off-white | `#F8FAFC` | Main text on dark surfaces |
| Slate | `#94A3B8` | Secondary text and metadata |
| Supporting cyan | `#22D3EE` | Small technical highlights, focus and signal accents |
| Secondary navy | `#151E2B` | Alternate sections and standard surfaces |
| Raised navy | `#1B2636` | Cards, panels and elevated surfaces |

Use semantic CSS tokens from `src/app/globals.css`. Cyan supports the electric-blue identity; it must not compete as a second primary brand colour. Do not introduce one-off colours in components.

## Typography
- Space Grotesk: display headings and editorial statements.
- Inter: body copy, forms and interface text.
- JetBrains Mono: code, technical labels and structured metadata.
- Noto Sans Malayalam may be introduced when Malayalam content is published.

Use the scale and responsive rules in `docs/design/typography.md`.

## Layout and visual language
- Editorial dark-tech, not generic neon cyberpunk.
- Use generous but controlled whitespace and strong content hierarchy.
- Use asymmetric layouts where they support the story.
- Alternate section surfaces sparingly to create rhythm.
- Preserve the original portfolio's framed, nearly square project/card treatment. Do not round every panel.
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
