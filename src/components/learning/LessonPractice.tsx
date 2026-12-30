'use client';

import { useId, useState } from 'react';
import type { LessonBlock } from '@/content/lessons';

type PracticeBlock = Extract<LessonBlock, { type: 'practice' }>;

export function LessonPractice({ block }: { block: PracticeBlock }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [response, setResponse] = useState('');

  return (
    <section className="lesson-practice" aria-labelledby={`lesson-practice-title-${id}`}>
      <header className="lesson-learning-header">
        <span className="lesson-visual-kicker">Apply what you learned</span>
        <h3 id={`lesson-practice-title-${id}`}>{block.title}</h3>
        <p>{block.scenario}</p>
      </header>
      <div className="lesson-practice-task">
        <strong>Your task</strong>
        <p>{block.task}</p>
      </div>
      <div className="lesson-practice-answer">
        <label htmlFor={`practice-response-${id}`}>Work through your answer</label>
        <textarea
          id={`practice-response-${id}`}
          aria-describedby={`practice-note-${id}`}
          value={response}
          onChange={(event) => setResponse(event.target.value)}
          rows={6}
          placeholder="Describe your design, code, decisions or reasoning…"
        />
        <small id={`practice-note-${id}`}>Your response stays in this page session. It is not submitted or saved.</small>
      </div>
      <div className="lesson-practice-details">
        <details>
          <summary>Reveal a hint ({block.hints.length})</summary>
          <ol>{block.hints.map((hint, index) => <li key={hint}>{index + 1}. {hint}</li>)}</ol>
        </details>
        <details>
          <summary>Self-assessment checklist</summary>
          <ul>{block.successCriteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
        </details>
        {block.solution ? (
          <details>
            <summary>Compare with a model approach</summary>
            <p>{block.solution}</p>
          </details>
        ) : null}
      </div>
    </section>
  );
}
