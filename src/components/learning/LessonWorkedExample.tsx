import type { LessonBlock } from '@/content/lessons';

type WorkedExampleBlock = Extract<LessonBlock, { type: 'worked_example' }>;

export function LessonWorkedExample({ block }: { block: WorkedExampleBlock }) {
  return (
    <section className="lesson-worked-example" aria-labelledby="worked-example-title">
      <header className="lesson-learning-header">
        <span className="lesson-visual-kicker">Worked example</span>
        <h3 id="worked-example-title">{block.title}</h3>
        <p>{block.scenario}</p>
      </header>
      <ol className="lesson-worked-steps">
        {block.steps.map((step, index) => (
          <li key={step.title}>
            <span className="lesson-worked-step-number" aria-hidden="true">{index + 1}</span>
            <div>
              <h4>{step.title}</h4>
              <p>{step.explanation}</p>
              {step.evidence ? <pre><code>{step.evidence}</code></pre> : null}
            </div>
          </li>
        ))}
      </ol>
      <p className="lesson-worked-takeaway">
        <strong>Key takeaway:</strong> {block.takeaway}
      </p>
    </section>
  );
}
