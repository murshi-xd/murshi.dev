# Murshi.dev typography

## Font families
| Family | Role |
|---|---|
| Space Grotesk | Display headings and expressive statements |
| Inter | Body copy, navigation, labels and controls |
| JetBrains Mono | Code, technical labels and data-like metadata |
| Noto Sans Malayalam | Optional font when Malayalam articles or lessons are introduced |

Space Grotesk, Inter and JetBrains Mono are loaded through `next/font` and exposed as CSS variables from the root layout. Do not load the same family again using a CSS import.

## Hierarchy
- H1: one per page; clear page identity; responsive clamp; tight but readable leading.
- H2: major section heading.
- H3: card or subsection title.
- Body: comfortable line length and line-height between 1.6 and 1.85 depending on size.
- Metadata: compact, muted, but never below accessible readability without a strong reason.
- Code: JetBrains Mono with horizontal overflow handled at the code block.

## Usage rules
- Do not use display font for long paragraphs.
- Avoid excessive letter spacing in small body text.
- Use weight and size to establish hierarchy before adding colour.
- Do not use colour alone to distinguish heading levels.
- Maintain visible focus styles around interactive elements.
