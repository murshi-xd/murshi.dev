'use client';

import { useEffect, useId, useState } from 'react';

type LessonDiagramProps = {
  title: string;
  description: string;
  source: string;
};

export function LessonDiagram({ title, description, source }: LessonDiagramProps) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const renderId = `lesson-diagram-${generatedId}`;
  const descriptionId = `${renderId}-description`;
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      setSvg('');
      setFailed(false);

      try {
        const { default: mermaid } = await import('mermaid');

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'dark',
          flowchart: {
            htmlLabels: false,
            useMaxWidth: true,
            curve: 'basis',
          },
          themeVariables: {
            background: '#0d1018',
            primaryColor: '#161a24',
            primaryTextColor: '#f8fafc',
            primaryBorderColor: '#7ca8ff',
            lineColor: '#38bdf8',
            secondaryColor: '#10131b',
            tertiaryColor: '#161a24',
            mainBkg: '#161a24',
            nodeBorder: '#7ca8ff',
            clusterBkg: '#10131b',
            clusterBorder: '#475569',
            edgeLabelBackground: '#0d1018',
            fontFamily: 'Inter, Segoe UI, sans-serif',
          },
        });

        const parsed = await mermaid.parse(source);
        if (!parsed) throw new Error('Invalid diagram definition.');

        const result = await mermaid.render(renderId, source);
        if (!cancelled) setSvg(result.svg);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [renderId, source]);

  return (
    <figure className="lesson-visual lesson-diagram">
      <figcaption className="lesson-visual-caption">
        <span className="lesson-visual-kicker">Architecture diagram</span>
        <h3>{title}</h3>
        <p id={descriptionId}>{description}</p>
      </figcaption>
      <div
        className="lesson-diagram-surface"
        role="img"
        aria-label={title}
        aria-describedby={descriptionId}
      >
        {svg ? (
          <div
            className="lesson-diagram-svg"
            // Mermaid is rendered with its strict security mode and no HTML labels.
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <p className="lesson-visual-state" role="status">
            {failed
              ? 'This diagram could not be rendered. The description above explains the concept.'
              : 'Rendering diagram…'}
          </p>
        )}
      </div>
    </figure>
  );
}
