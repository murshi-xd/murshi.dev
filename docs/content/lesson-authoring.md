# Lesson authoring standard

Murshi.dev lessons should help a learner build a usable mental model, apply it to a realistic engineering problem and retrieve the important ideas later. Do not add blocks only to make a lesson longer or more visually busy.

## Recommended lesson sequence

1. **Orient** — state measurable outcomes and prerequisites.
2. **Activate** — ask a short prediction or diagnostic question.
3. **Explain** — introduce one concept at a time, pairing a diagram with nearby explanation when it improves understanding.
4. **Demonstrate** — work through an authentic example, making decisions and failure paths explicit.
5. **Practise** — give a similar but not identical problem with progressive hints.
6. **Apply** — ask the learner to design, debug, implement or evaluate something independently.
7. **Verify** — use knowledge checks with answer-specific feedback, not only a list of questions.
8. **Retain** — summarise the key ideas and revisit them in later lessons.

Use the sequence as a design guide, not a rigid rule. A short lesson may combine stages; a complex lesson may need more than one worked example.

## Reusable learning blocks

The lesson schema supports these first-class teaching blocks:

### Worked example

`worked_example` contains a realistic scenario, two to seven ordered steps, optional code or evidence for each step, and a concise takeaway. The explanation should reveal why each decision is made, not merely list the actions.

It is shown as part of the chapter, not in a box: the title as a section heading, the scenario as a paragraph, the steps as a numbered list where each step title is the bold lead, and the takeaway as a callout. So write step titles without a final full stop, use the same example as any picture nearby, and place the block before the chapter's closing paragraph.

### Knowledge check

`knowledge_check` presents one question with two to five options, exactly one correct option, feedback for every option and an overall explanation. Optional hints should nudge reasoning without revealing the answer. Questions should test a misconception or an important decision, not trivia.

### Guided practice

For now the lesson page leaves out `practice` and `knowledge_check` blocks, and a heading placed directly before one (`readingBlocks` in `LessonView.tsx`). Keep writing them: they stay in the lesson and show again when that filter is removed.

`practice` presents a scenario, a concrete task, progressive hints, a self-assessment checklist and an optional model approach. The learner's response is currently kept only in page state: it is not submitted, persisted or associated with an account. Do not imply that progress is saved.

## Quality principles

- Write outcomes using observable verbs: trace, distinguish, design, validate, debug, compare or evaluate.
- Define unfamiliar terms before using them repeatedly.
- Explain each diagram or chart in adjacent prose and make its key information available as text.
- Every term a picture uses must be explained in the chapter text, before the picture or directly after it. A learner who does not know a word on a card has nowhere else to look.
- Give each reference a one-line `note` saying what the reader will find there.
- Use realistic inputs, outputs, error conditions and trade-offs.
- Label simulated or illustrative values clearly. Never present teaching numbers as measured benchmarks.
- Show at least one failure path for reliability and security topics.
- Separate provider-specific behaviour from provider-neutral engineering principles. Link to current provider documentation and state endpoint/model assumptions.
- Make examples internally consistent: schema constraints, code behaviour and expected outputs must agree.
- Distinguish model output quality from trusted application state, permission checks and business correctness.
- Include answer-specific feedback explaining why an option is right or wrong.

## Review workflow

The two foundation lessons have preview-only teaching revisions. On a Vercel Preview deployment, append `?review=teaching-v2` to either lesson URL to inspect them. The preview revision is noindex and is guarded by `VERCEL_ENV === 'preview'`. It is composed from the existing published CMS lesson at render time; it does not modify Supabase.

The standard lesson URL continues to use the unchanged CMS content. Once the owner approves the revised teaching content, the approved block arrays can be written to the two Supabase lesson records. Do not change publication status or replace CMS content before review approval.

## Visual design standard

Use the reusable Murshi.dev visual engine rather than authoring one-off HTML or embedding screenshots of diagrams.

- **Architecture infographics** show responsibility layers, component cards, side panels, governance boundaries and a legend.
- **Interactive diagrams** are for relationships worth exploring. Every node needs a concise description and a useful detail. Keep node counts manageable and provide the mobile tap-to-inspect fallback.
- **Process flows** explain temporal order and failure paths. Do not autoplay; learners control the step progression.
- **Educational infographics** summarise a small set of related concepts. Avoid dense cards that simply repeat surrounding paragraphs.
- **Charts** need trustworthy source data or an explicit illustrative label, with a readable table alternative.
- **Maths** must include a plain-language description of the equation.
- **Code** is syntax-highlighted but does not run automatically. Use a separate sandbox/exercise when execution is pedagogically useful.

Visuals must answer a learning question. Do not add motion or decorative connectors when they do not communicate order, relationship, state or feedback. Respect reduced-motion preferences and preserve a meaningful static/text fallback. See [Lesson visuals](./lesson-visuals.md) for complete Supabase JSON contracts, supported icons, media handling and package choices.

## Understanding computers (test content)

The eight chapters of the first module are written in `src/content/understanding-computers-lessons.ts` and checked by `tests/UnderstandingComputersLessons.test.ts`. They exist to try the lesson design and have not had an editorial review. The development server (`npm run dev`) shows them straight from that file, through `src/content/local-lessons.ts`, and lists them as available in the course outline; a build for the live site leaves them out. When they are ready to publish, `supabase/seeds/dev-understanding-computers.sql` holds the same content for the database. It is not a migration and must not be run on production before a review.

## Page layout and lists

On a wide screen a chapter's notes (what it covers, and the course outline link) sit on the left and stay in view while the text reads on the right. On a narrow screen the notes come first, above the text.

A list item may open with a bold lead: write it as `**Lead.** and then the rest`. Use this for a set of named things, each with a sentence or two, in place of cards.
