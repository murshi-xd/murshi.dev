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


  it('accepts a layered architecture infographic with a legend and side panel', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'architecture',
      variant: 'layered',
      title: 'AI application architecture',
      description: 'The application is organised into distinct responsibility layers.',
      layers: [
        {
          id: 'application',
          number: 1,
          title: 'Application layer',
          description: 'Receives and routes requests.',
          accent: 'blue',
          components: [{ id: 'api', title: 'Backend API', description: 'Applies application rules.', icon: 'server' }],
        },
        {
          id: 'model',
          number: 2,
          title: 'Model layer',
          description: 'Generates responses.',
          accent: 'violet',
          components: [{ id: 'llm', title: 'LLM provider', description: 'Processes the supplied context.', icon: 'brain' }],
        },
      ],
      sidePanels: [{
        title: 'Governance',
        accent: 'rose',
        items: [{ title: 'Access control', description: 'Checks caller permissions.', icon: 'shield' }],
      }],
      legend: [{ style: 'solid', label: 'Primary request flow' }],
    }));

    expect(result.success).toBe(true);
  });

  it('rejects duplicate architecture component IDs', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'architecture',
      variant: 'pipeline',
      title: 'Invalid architecture',
      description: 'This example repeats a component ID.',
      layers: [
        { id: 'one', title: 'One', description: 'First layer.', accent: 'blue', components: [{ id: 'duplicate', title: 'API', description: 'API.', icon: 'server' }] },
        { id: 'two', title: 'Two', description: 'Second layer.', accent: 'green', components: [{ id: 'duplicate', title: 'Database', description: 'Database.', icon: 'database' }] },
      ],
      legend: [{ style: 'solid', label: 'Flow' }],
    }));

    expect(result.success).toBe(false);
  });

  it('accepts an interactive diagram whose edges reference existing nodes', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'interactive_diagram',
      title: 'Request flow',
      description: 'Select nodes to inspect each responsibility.',
      nodes: [
        { id: 'client', title: 'Client', description: 'Sends a request.', icon: 'app', accent: 'blue', x: 0, y: 0 },
        { id: 'api', title: 'API', description: 'Validates the request.', icon: 'server', accent: 'teal', x: 220, y: 0 },
      ],
      edges: [{ id: 'client-api', source: 'client', target: 'api', style: 'solid', label: 'request' }],
    }));

    expect(result.success).toBe(true);
  });

  it('rejects interactive diagram edges that point to missing nodes', () => {
    const result = lessonSchema.safeParse(lessonWithBlock({
      type: 'interactive_diagram',
      title: 'Invalid request flow',
      description: 'An edge points to an unknown node.',
      nodes: [
        { id: 'client', title: 'Client', description: 'Sends a request.', icon: 'app', accent: 'blue', x: 0, y: 0 },
        { id: 'api', title: 'API', description: 'Validates the request.', icon: 'server', accent: 'teal', x: 220, y: 0 },
      ],
      edges: [{ id: 'client-model', source: 'client', target: 'model', style: 'dashed' }],
    }));

    expect(result.success).toBe(false);
  });

  it('accepts a process walkthrough, educational infographic and math formula', () => {
    const blocks = [
      {
        type: 'process_flow',
        title: 'Process a request',
        description: 'Follow a safe request lifecycle.',
        steps: [
          { title: 'Authenticate', description: 'Identify the caller.', icon: 'user' },
          { title: 'Validate', description: 'Check the request contract.', icon: 'shield' },
        ],
      },
      {
        type: 'infographic',
        title: 'Three validation layers',
        items: [
          { number: '01', title: 'Parse', description: 'Check syntax.', icon: 'code', accent: 'blue' },
          { number: '02', title: 'Validate', description: 'Check structure.', icon: 'file', accent: 'violet' },
        ],
      },
      {
        type: 'math',
        latex: 'B_{remaining}=C_{window}-T_{input}',
        description: 'A simplified token budget.',
        display: true,
      },
    ];
    for (const block of blocks) {
      expect(lessonSchema.safeParse(lessonWithBlock(block)).success).toBe(true);
    }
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
