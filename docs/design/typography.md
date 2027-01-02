# Murshi.dev typography

## Font families

| Family              | Role                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| Geist               | Everything set in text: headings, body copy, navigation, labels and controls |
| Geist Mono          | Code and data-like metadata                                                  |
| Noto Sans Malayalam | Optional font when Malayalam articles or lessons are introduced              |

Geist and Geist Mono are loaded through `next/font` and exposed as the CSS variables `--font-geist` and `--font-geist-mono` on the `<html>` element, so the tokens in `:root` can read them. Do not load the same family again using a CSS import.

One family carries the whole hierarchy. Headings are weight 600 with tight tracking (about -0.04em at display sizes); body copy is weight 400.

## Hierarchy

- H1: one per page; clear page identity; responsive clamp; tight but readable leading.
- H2: major section heading.
- H3: card or subsection title.
- Body: comfortable line length and line-height between 1.6 and 1.85 depending on size.
- Metadata: compact, muted, but never below accessible readability without a strong reason.
- Code: Geist Mono with horizontal overflow handled at the code block.

## Scale

Font sizes are the `--text-*` tokens in `globals.css`; see “Type scale and measures” in `design-system.md`.

## Usage rules

- Avoid excessive letter spacing in small body text.
- Use weight and size to establish hierarchy before adding colour.
- Do not use colour alone to distinguish heading levels.
- Maintain visible focus styles around interactive elements.
