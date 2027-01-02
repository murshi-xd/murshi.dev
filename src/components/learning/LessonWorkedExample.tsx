import reading from '@/components/shared/reading.module.css';
import type { LessonBlock } from '@/content/lessons';

type WorkedExampleBlock = Extract<LessonBlock, { type: 'worked_example' }>;

/**
 * A worked example, written as part of the chapter rather than set apart in a box: a heading,
 * the situation, numbered steps that each open with a bold lead, and the takeaway as a callout.
 * It returns its parts side by side so they take the chapter's own spacing.
 */
export function LessonWorkedExample({ block }: { block: WorkedExampleBlock }) {
  return (
    <>
      <h2 className={reading.heading}>{block.title}</h2>
      <p className={reading.paragraph}>{block.scenario}</p>
      <ol role="list" className={reading.list}>
        {block.steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}.</strong> {step.explanation}
            {step.evidence ? <code className={reading.evidence}>{step.evidence}</code> : null}
          </li>
        ))}
      </ol>
      <aside className={reading.callout} data-tone="info">
        <h3>Key takeaway</h3>
        <p>{block.takeaway}</p>
      </aside>
    </>
  );
}
