# Murshi.dev motion and interaction guidelines

## Motion philosophy
Motion should communicate hierarchy, feedback or spatial relationships. It must not delay content or become the main attraction.

## Approved patterns
- Small hero entrance fade/translate.
- One-time scroll reveal for selected sections and cards.
- Short button and link hover transitions.
- Navigation underline transition.
- Small arrow movement on hover.
- Subtle architecture signal animation where it does not compete with reading.

## Timing
- Micro-interactions: approximately 160–220ms.
- Card and navigation transitions: approximately 200–280ms.
- Scroll reveals: approximately 500–700ms, one time only.
- Stagger only small groups and cap delays so content is not held back.

## Accessibility
- Respect `prefers-reduced-motion: reduce`.
- Content must be visible if JavaScript or IntersectionObserver is unavailable.
- Never hide essential content until a scroll animation runs.
- Avoid flashing, rapid repetition, parallax and scroll hijacking.
- Maintain visible keyboard focus independent of hover.

## Interaction feedback
- Use links for navigation and buttons for actions.
- Make controls identifiable by visible labels.
- Hover cannot be the only way to reveal controls or meaning.
- Native disclosure controls should retain keyboard behaviour.
- Avoid interactions that change layout unexpectedly.
