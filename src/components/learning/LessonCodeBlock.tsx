import { codeToHtml } from 'shiki';
import type { LessonBlock } from '@/content/lessons';

type CodeBlock = Extract<LessonBlock, { type: 'code' }>;

const languageMap = {
  json: 'json',
  typescript: 'typescript',
  python: 'python',
} as const;

export async function LessonCodeBlock({ block }: { block: CodeBlock }) {
  let html = '';
  try {
    html = await codeToHtml(block.code, {
      lang: languageMap[block.language],
      theme: 'github-dark-default',
    });
  } catch {
    html = '';
  }

  return (
    <figure className="lesson-code-figure">
      <figcaption>{block.label}<span>{block.language}</span></figcaption>
      {html ? (
        <div className="lesson-code-highlight" dangerouslySetInnerHTML={{ __html: html }}/>
      ) : (
        <pre><code>{block.code}</code></pre>
      )}
    </figure>
  );
}
