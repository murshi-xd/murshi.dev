'use client';

import { useEffect, useState } from 'react';
import type { LessonBlock } from '@/content/lessons';
import './LessonCodeBlock.module.css';

type CodeBlock = Extract<LessonBlock, { type: 'code' }>;

const languageMap = {
  json: 'json',
  typescript: 'typescript',
  python: 'python',
} as const;

export function LessonCodeBlock({ block }: { block: CodeBlock }) {
  const [html, setHtml] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function highlight() {
      try {
        const { codeToHtml } = await import('shiki');
        const rendered = await codeToHtml(block.code, {
          lang: languageMap[block.language],
          theme: 'github-dark-default',
        });
        if (!cancelled) setHtml(rendered);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    void highlight();
    return () => {
      cancelled = true;
    };
  }, [block.code, block.language]);

  return (
    <figure className="lesson-code-figure" aria-busy={!html && !failed}>
      <figcaption>
        {block.label}
        <span>{block.language}</span>
      </figcaption>
      {html ? (
        <div className="lesson-code-highlight" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre>
          <code>{block.code}</code>
        </pre>
      )}
    </figure>
  );
}
