# Murshi.dev accessibility checklist

## Implemented foundations
- Each page uses a shared page layout with a skip-to-content link and one `main` landmark.
- Primary and footer navigation have accessible names.
- The mobile navigation uses a native `details` / `summary` disclosure.
- Visible focus styling is provided globally.
- Images that are decorative are hidden from assistive technology; meaningful images require meaningful alternative text.
- Scroll reveal content remains visible when JavaScript, IntersectionObserver or reduced-motion preferences prevent animation.
- Reduced-motion preferences are respected in the shared motion layer.
- Mobile menu links and primary interactions use touch-friendly target sizing.
- Automated tests cover the skip link, main landmark, named navigation regions and native mobile disclosure structure.

## Colour contrast
The core palette has the following approximate contrast ratios against brand navy `#10151F`:
| Foreground | Ratio |
|---|---:|
| Off-white `#F8FAFC` | 17.5:1 |
| Slate `#94A3B8` | 7.1:1 |
| Bright blue `#60A5FA` | 7.2:1 |
| Cyan `#22D3EE` | 10.1:1 |
| Electric blue `#2563EB` | 3.5:1 |

Use electric blue primarily for fills and decorative accents on dark backgrounds. Use bright blue or off-white for small text. Contrast ratios for buttons and text must be checked against their actual rendered background combinations.

## Release audit still required
- Navigate all pages using keyboard only, including menu disclosure, project links, course/lesson navigation and all expanded details.
- Check focus order and ensure focus is not hidden behind the sticky navigation.
- Test with VoiceOver on iOS/macOS and a desktop screen reader such as NVDA.
- Check text resizing and reflow at 200% zoom and 320 CSS-pixel width.
- Inspect contrast for real components, hover, focus, disabled and status states.
- Confirm reduced-motion behaviour on physical devices.
- Review accessible names and link purposes for all icon-only and external links.
- Run an automated browser accessibility scan in the final browser QA pass.

Automated unit/component tests do not replace this manual audit.
