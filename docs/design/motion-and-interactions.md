# Murshi.dev motion and interaction guidelines

## Motion philosophy
Motion should communicate hierarchy, feedback or spatial relationships. It must not delay content or become the main attraction.

## Approved patterns
- One-time scroll reveal for selected sections and cards.
- Short button and link hover transitions.
- Small arrow movement on hover.
- The flow field: six soft sheets of light whose waves travel slowly while each sheet also rises and falls at its own pace, so the places where streaks cross keep moving, behind the first and last homepage sections only. It is faded where text sits, pauses when it is off screen or the tab is hidden, and draws a single still frame under reduced motion.
- The four-layer picture in the hero: one layer lights at a time as a pulse moves down, on an eight-second cycle. Pointing at a label lights its layer and holds the rest still.
- A short fade when the journey filter changes.
- A project picture lifts a few pixels when its card is pointed at, only where the card opens something.
- On the Learn page a path's plate lifts a few pixels and its junction on the trunk glows when the path is pointed at.
- On a course outline a stop lights when its phase is opened, and the chevron turns. Nothing on the route moves on its own.
- A row in the list of articles or of resources lights a stop on its hairline when it is pointed at, and its arrow moves a few pixels. Nothing else on the Blog, article, Resources, Author, Cookie notice or error pages moves apart from the shared scroll reveal.

Continuous motion is limited to those two hero pieces. Do not add moving backgrounds to reading sections.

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

## Sliding panels

The reference panel at the end of a chapter or article (`SourceList.tsx`), the course outline beside a chapter (`CourseOutlineButton.tsx`) and "How I did it" on each homepage result (`ImpactStory.tsx`) share one panel, `src/components/shared/SlidePanel.tsx`, so the reader stays on the page.

- On phones it is a sheet that rises from the bottom: 90% of the screen height for a reference, and only as tall as its list for the outline. From 768px it slides in from a side: references from the right, the outline from the left.
- Opening and closing take the same time, a little under half a second, with the same gentle curve and no overshoot. Leaving uses its own keyframes, because reversing a finished animation does not replay it.
- It is a modal dialog: focus stays inside it, Escape or a click on the dimmed page closes it, and focus returns to what opened it. The page behind is held still, keeping the scrollbar's room so it does not jump sideways. Motion is skipped when reduced motion is requested.
- What opens it is still an ordinary link, so a modified click opens a new tab.
- The outline lists the published chapters by module and marks the one being read.
- Each reference has a one-line `note` saying what is there. Only sites listed in `src/lib/embeddable-sources.ts` are shown inside the panel. That list also feeds the `frame-src` rule of the content security policy. A site that refuses framing is not listed; its panel explains this and offers a new tab. Check a site's headers with `curl -sI` before adding it.
