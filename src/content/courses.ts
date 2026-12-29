import { z } from 'zod';

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const supportingItemSchema = z.object({
  kind: z.enum([
    'phase', 'module', 'chapter', 'topic', 'project', 'exercise', 'interview_question',
    'completion_criterion', 'reference', 'appendix', 'section', 'checklist_item',
    'capstone', 'tool_reference', 'role', 'specialisation', 'methodology', 'assessment', 'other',
  ]),
  title: z.string().min(1),
  text: z.string(),
  sequenceOrder: z.number().int(),
});

const lessonSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().default(''),
  status: z.enum(['planned', 'draft', 'published']),
  supportingItems: z.array(supportingItemSchema).optional(),
});

const moduleSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().default(''),
  sequenceOrder: z.number().int().optional(),
  sourceLabel: z.string().optional(),
  lessons: z.array(lessonSchema).default([]),
  supportingItems: z.array(supportingItemSchema).optional(),
});

const phaseSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().default(''),
  sequenceOrder: z.number().int(),
  sourceLabel: z.string().optional(),
  modules: z.array(moduleSchema).default([]),
  supportingItems: z.array(supportingItemSchema).optional(),
});

export const courseSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  level: z.string().min(1),
  status: z.enum(['in-development', 'published']),
  publishedAt: z.string().optional(),
  updatedAt: z.string().optional(),
  outcomes: z.array(z.string().min(1)).default([]),
  phases: z.array(phaseSchema).default([]),
  // Flattened for existing course summaries and lesson-count components.
  modules: z.array(moduleSchema).default([]),
  supportingItems: z.array(supportingItemSchema).optional(),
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
 * The database is the curriculum source of truth. These light local fallbacks
 * keep the four course paths identifiable when Supabase is not configured.
 * Detailed phases, modules and chapter outlines are loaded from Supabase.
 */
const fallbackOutlines: Record<string, string[]> = {
  'ai-assisted-software-engineering': [
    'Foundations of AI-assisted software engineering',
    'Claude Code and the Claude ecosystem',
    'Context engineering and project instructions',
    'Reusable Skills and workflow capabilities',
    'MCP and developer-agent integrations',
    'Agentic coding workflows and orchestration',
    'The modern AI-assisted development ecosystem',
    'Requirements, specification and architecture',
    'AI-assisted testing and software quality',
    'Debugging, code review and verification',
    'Engineering productivity and automation',
    'Hooks, plugins and extensibility',
    'Security, privacy and governance',
    'Team workflows and collaboration',
    'End-to-end AI-assisted engineering',
  ],
  'ai-engineering': [
    'Computer and Programming Fundamentals',
    'Computer Science and Software Engineering',
    'Mathematics, Statistics and Data Engineering',
    'Artificial Intelligence and Machine Learning',
    'Deep Learning and Foundation Models',
    'Generative AI and LLM Application Engineering',
    'Agentic AI and Multi-Agent Engineering',
    'AI Evaluations and Quality Assurance',
    'Cybersecurity and AI Security',
    'AI Safety, Governance and Compliance',
    'Enterprise AI platform architecture',
  ],
  'system-design-architecture': [
    'System Design Foundations',
    'Database Design and Internals',
    'Distributed Systems Fundamentals',
    'Messaging and Event-Driven Architecture',
    'Core Architecture Components',
    'Scalable Architecture Patterns',
    'Reliability, Availability, and Disaster Recovery',
    'Security, Privacy, and Multi-Tenancy',
    'Advanced Distributed Architecture',
    'Complete System Design Interview Problem Bank',
    'Senior-Level Mock Interviews and Architectural Judgment',
    'Enterprise architecture and principal engineering',
    'Cross-cutting topics and mastery tracker',
  ],
  'cloud-production-engineering': [
    'Cloud, Infrastructure and Model Serving',
    'DevOps, MLOps, LLMOps and AgentOps',
    'Observability, Monitoring and Reliability Engineering',
    'Infrastructure, Deployment, and Production Operations',
    'Scalable multi-tenant architecture and FinOps',
  ],
};

const fallbackCourseRows = [
  {
    slug: 'ai-assisted-software-engineering',
    title: 'AI-Assisted Software Engineering',
    description: 'A practical programme for engineering with coding agents, context, skills, MCP, agentic workflows, verification, automation and team practices.',
    level: 'Foundational to advanced',
  },
  {
    slug: 'ai-engineering',
    title: 'AI Engineering',
    description: 'The complete AI engineering programme, from computer science and data foundations through machine learning, deep learning, LLMs, RAG, agents, evaluation, security, governance and AI platform architecture.',
    level: 'Absolute beginner to expert',
  },
  {
    slug: 'system-design-architecture',
    title: 'System Design & Architecture',
    description: 'A full system design roadmap covering foundations, databases, distributed systems, messaging, architecture patterns, reliability, security, advanced distributed design, interview problem solving and senior-level architectural judgment.',
    level: 'Foundational to senior',
  },
  {
    slug: 'cloud-production-engineering',
    title: 'Cloud & Production Engineering',
    description: 'Cloud infrastructure and production operations across containers, distributed systems, messaging, model serving, DevOps, MLOps, LLMOps, observability, SRE, resilience, infrastructure security and FinOps.',
    level: 'Intermediate to expert',
  },
];

export const courses: Course[] = z.array(courseSchema).parse(
  fallbackCourseRows.map((course) => ({
    ...course,
    status: 'in-development',
    outcomes: [],
    modules: [],
    phases: (fallbackOutlines[course.slug] ?? []).map((title, index) => ({
      slug: `phase-${String(index + 1).padStart(2, '0')}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
      title,
      summary: '',
      sequenceOrder: index + 1,
      modules: [],
    })),
  })),
);

export function getCourses(): Course[] {
  return [...courses];
}

export function getCourseBySlug(slug: string): Course | undefined {
  return getCourses().find((course) => course.slug === slug);
}
