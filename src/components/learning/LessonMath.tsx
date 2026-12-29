import katex from 'katex';
import 'katex/dist/katex.min.css';
import type { LessonBlock } from '@/content/lessons';

type MathBlock = Extract<LessonBlock, { type: 'math' }>;

export function LessonMath({ block }: { block: MathBlock }) {
  let html = '';
  try {
    html = katex.renderToString(block.latex, {
      displayMode: block.display,
      throwOnError: false,
      trust: false,
      strict: 'error',
      output: 'htmlAndMathml',
    });
  } catch {
    html = '';
  }

  return (
    <figure className="lesson-math" aria-label={block.description}>
      {html ? (
        <div className="lesson-math-render" dangerouslySetInnerHTML={{ __html: html }}/>
      ) : (
        <code className="lesson-math-fallback">{block.latex}</code>
      )}
      <figcaption>{block.description}</figcaption>
    </figure>
  );
}
