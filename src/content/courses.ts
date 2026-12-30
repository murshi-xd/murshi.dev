import { z } from 'zod';
import { additionalCourses } from './advanced-courses';

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const lessonSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  status: z.enum(['planned', 'draft', 'published']),
});

const moduleSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  lessons: z.array(lessonSchema).min(1),
});

export const courseSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  level: z.string().min(1),
  status: z.enum(['in-development', 'published']),
  publishedAt: z.string().optional(),
  updatedAt: z.string().optional(),
  outcomes: z.array(z.string().min(1)).min(1),
  modules: z.array(moduleSchema).min(1),
}).superRefine((course, context) => {
  if (course.status !== 'published') return;

  course.modules.forEach((module, moduleIndex) => {
    module.lessons.forEach((lesson, lessonIndex) => {
      if (lesson.status !== 'published') {
        context.addIssue({
          code: 'custom',
          message: 'A published course can only expose published lessons.',
          path: ['modules', moduleIndex, 'lessons', lessonIndex, 'status'],
        });
      }
    });
  });
});

export type Course = z.infer<typeof courseSchema>;

/**
 * Local-first course content. Keep this public shape stable so the future
 * content service can map database records to the same validated contract.
 */
export const courses: Course[] = z.array(courseSchema).parse([
  {
    slug: 'ai-engineering-foundations',
    title: 'AI Engineering Foundations',
    description:
      'An applied introduction to designing LLM-powered software: how models connect to context, retrieval, tools, workflows and evaluation.',
    level: 'Foundational',
    status: 'in-development',
    outcomes: [
      'Describe the main components of an LLM-powered application.',
      'Explain how context, embeddings and retrieval support grounded responses.',
      'Design clear tool contracts and controlled agent workflows.',
      'Plan evaluations for quality, reliability and safe behaviour.',
    ],
    modules: [
      {
        slug: 'llm-application-foundations',
        title: 'LLM application foundations',
        summary: 'Understand the building blocks and boundaries of an LLM application.',
        lessons: [
          {
            slug: 'llm-application-landscape',
            title: 'The LLM application landscape',
            summary: 'Models, application code, context, tools and the systems around them.',
            status: 'published',
          },
          {
            slug: 'context-and-structured-outputs',
            title: 'Context and structured outputs',
            summary: 'Shape inputs and validate model outputs at application boundaries.',
            status: 'published',
          },
        ],
      },
      {
        slug: 'retrieval-and-knowledge',
        title: 'Retrieval and knowledge',
        summary: 'Explore how external knowledge can support relevant, source-grounded responses.',
        lessons: [
          {
            slug: 'embeddings-and-semantic-search',
            title: 'Embeddings and semantic search',
            summary: 'Build an intuition for vector representations and similarity search.',
            status: 'draft',
          },
          {
            slug: 'retrieval-augmented-generation',
            title: 'Retrieval-augmented generation',
            summary: 'Connect chunking, metadata, retrieval and answer generation.',
            status: 'draft',
          },
        ],
      },
      {
        slug: 'tools-and-agent-workflows',
        title: 'Tools and agent workflows',
        summary: 'Connect model decisions to bounded actions and controlled workflows.',
        lessons: [
          {
            slug: 'tool-contracts',
            title: 'Tool contracts and validation',
            summary: 'Define inputs, outputs, permissions and failure behaviour for tools.',
            status: 'draft',
          },
          {
            slug: 'agent-orchestration',
            title: 'Agent orchestration and state',
            summary: 'Understand workflow state, routing, retries and human approval.',
            status: 'draft',
          },
        ],
      },
      {
        slug: 'evaluation-and-trust',
        title: 'Evaluation and trust',
        summary: 'Treat quality, safety and operational visibility as core engineering work.',
        lessons: [
          {
            slug: 'evaluating-llm-systems',
            title: 'Evaluating LLM systems',
            summary: 'Create representative test cases and assess retrieval and response quality.',
            status: 'draft',
          },
          {
            slug: 'safety-privacy-and-observability',
            title: 'Safety, privacy and observability',
            summary: 'Plan safeguards, privacy boundaries, auditability and monitoring.',
            status: 'draft',
          },
        ],
      },
    ],
  },
]);

export function getCourses(): Course[] {
  return [...courses, ...additionalCourses];
}

export function getCourseBySlug(slug: string): Course | undefined {
  return getCourses().find((course) => course.slug === slug);
}
