import { describe, expect, it } from 'vitest';
import { lessonSchema } from '@/content/lessons';

function lessonWithBlock(block: unknown) {
  return {
    courseSlug: 'ai-engineering-foundations',
    moduleSlug: 'llm-application-foundations',
    slug: 'visual-block-test',
    title: 'Visual block test',
    summary: 'A small lesson used to validate structured visual content.',
    status: 'draft',
    durationMinutes: 10,
    outcomes: ['Understand the visual example.'],
    blocks: [block],
    sources: [{
      title: 'Example source',
      publisher: 'Murshi.dev test fixture',
      url: 'https://example.com/reference',
    }],
  };
}

describe('lesson visual content contracts', () => {
  it('accepts Mermaid diagrams with an accessible text description', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'diagram',
      title: 'Example request flow',
      description: 'The request is authenticated, processed by the application and validated before a response is returned.',
      source: 'flowchart LR\n  A[Client] --> B[API]\n  B --> C[Model]',
    }));

    expect(result.success).toBe(true);
  });

  it('accepts bounded chart data and a labelled series', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'chart',
      chartType: 'bar',
      title: 'Illustrative validation results',
      description: 'Teaching examples only; these are not benchmark results.',
      xKey: 'case',
      yLabel: '1 = accepted, 0 = rejected',
      series: [{ dataKey: 'accepted', label: 'Accepted' }],
      data: [
        { case: 'Valid input', accepted: 1 },
        { case: 'Missing field', accepted: 0 },
      ],
    }));

    expect(result.success).toBe(true);
  });

  it('rejects chart rows with missing or non-numeric series values', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'chart',
      chartType: 'line',
      title: 'Invalid example',
      description: 'This chart is intentionally invalid.',
      xKey: 'step',
      series: [{ dataKey: 'latency', label: 'Latency' }],
      data: [
        { step: 'API', latency: 10 },
        { step: 'Model', latency: 'unknown' },
      ],
    }));

    expect(result.success).toBe(false);
  });

  it('accepts image assets referenced by safe relative bucket paths', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'image',
      assetPath: 'ai-engineering-foundations/request-flow.webp',
      alt: 'A request flow from client to API and model.',
      caption: 'A simplified request lifecycle.',
      width: 1600,
      height: 900,
    }));

    expect(result.success).toBe(true);
  });

  it('rejects image path traversal outside the lesson media bucket', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'image',
      assetPath: '../private/secret.png',
      alt: 'Invalid path',
      width: 800,
      height: 450,
    }));

    expect(result.success).toBe(false);
  });
});
