import type { Course } from './courses';

export const additionalCourses: Course[] = [
  {
    slug: 'production-ready-llm-systems',
    title: 'Production-Ready LLM Systems',
    description: 'A focused, practical mini-course on request boundaries, structured tool execution, workflow safety and operating LLM-powered features reliably.',
    level: 'Intermediate',
    status: 'in-development',
    publishedAt: '2026-12-27T00:00:00.000Z',
    updatedAt: '2026-12-27T00:00:00.000Z',
    phases: [],
    outcomes: [
      'Design an LLM request pipeline with clear application and model responsibilities.',
      'Validate tool arguments and enforce permissions before execution.',
      'Define bounded retries, idempotency and human approval for side effects.',
      'Create evaluation and observability requirements for an LLM feature.'
    ],
    modules: [
      {
        slug: 'reliable-llm-workflows',
        title: 'Reliable LLM workflows',
        summary: 'Design a safe request path and define how the system behaves when model or tool execution fails.',
        lessons: [
          { slug: 'designing-reliable-llm-request-pipelines', title: 'Designing reliable LLM request pipelines', summary: 'Separate trusted application responsibilities from model behaviour and structure the request path.', status: 'draft' },
          { slug: 'evaluating-and-operating-llm-workflows', title: 'Evaluating and operating LLM workflows', summary: 'Build evaluation cases, instrument the workflow and define release gates for quality and safety.', status: 'draft' }
        ]
      }
    ]
  }
];
