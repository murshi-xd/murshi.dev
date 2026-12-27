'use client';

import { useState } from 'react';
import type { LessonBlock } from '@/content/lessons';

type KnowledgeCheckBlock = Extract<LessonBlock, { type: 'knowledge_check' }>;

export function LessonKnowledgeCheck({ block }: { block: KnowledgeCheckBlock }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const selectedOption = block.options.find((option) => option.id === selected);
  const isCorrect = selectedOption?.correct === true;

  return (
    <section className="lesson-knowledge-check" aria-labelledby="knowledge-check-question">
      <header className="lesson-learning-header">
        <span className="lesson-visual-kicker">Check your understanding</span>
        <h3 id="knowledge-check-question">{block.question}</h3>
      </header>
      {block.hint ? (
        <details className="lesson-check-hint">
          <summary>Need a hint?</summary>
          <p>{block.hint}</p>
        </details>
      ) : null}
      <fieldset className="lesson-check-options" disabled={checked}>
        <legend className="sr-only">Choose one answer</legend>
        {block.options.map((option) => (
          <label className={`lesson-check-option${selected === option.id ? ' is-selected' : ''}`} key={option.id}>
            <input
              type="radio"
              name={`knowledge-${block.question.slice(0, 32).replace(/[^a-z0-9]/gi, '-')}`}
              value={option.id}
              checked={selected === option.id}
              onChange={() => setSelected(option.id)}
            />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
      {!checked ? (
        <button
          className="lesson-check-submit"
          type="button"
          disabled={!selected}
          onClick={() => setChecked(true)}
        >
          Check answer
        </button>
      ) : (
        <div className={`lesson-check-feedback${isCorrect ? ' is-correct' : ' is-incorrect'}`} role="status" aria-live="polite">
          <strong>{isCorrect ? 'Correct — well reasoned.' : 'Not quite. Review the explanation.'}</strong>
          <p>{selectedOption?.feedback}</p>
          <p>{block.explanation}</p>
          <button
            className="lesson-check-reset"
            type="button"
            onClick={() => {
              setSelected(null);
              setChecked(false);
            }}
          >
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
