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
    'Foundations of AI-Assisted Software Engineering',
    'Claude Code and the Claude Ecosystem',
    'Context Engineering and Project Instructions',
    'Reusable Skills & Workflow Design',
    'MCP and Developer-Agent Integrations',
    'Agentic Coding Workflows and Orchestration',
    'The AI-Assisted Development Ecosystem',
    'Requirements, Specification & Architecture',
    'AI-Assisted Testing and Software Quality',
    'Debugging, Code Review & Verification',
    'Engineering Productivity and Automation',
    'Hooks, Plugins & Extensibility',
    'Security, Privacy & Governance',
    'Team Workflows & Collaboration',
    'End-to-End AI-Assisted Engineering',
  ],
  'ai-engineering': [
    'Computer and Programming Fundamentals',
    'Computer Science and Software Engineering',
    'Mathematics, Statistics and Data Engineering',
    'Artificial Intelligence and Machine Learning',
    'Deep Learning and Foundation Models',
    'Generative AI and LLM Application Engineering',
    'Agentic AI and Multi-Agent Engineering',
    'AI Evaluation & Quality Assurance',
    'Cybersecurity and AI Security',
    'AI Safety, Governance and Compliance',
    'Enterprise AI Platform Architecture',
  ],
  'system-design-architecture': [
    'System Design Foundations',
    'Database Design and Internals',
    'Distributed Systems Fundamentals',
    'Messaging & Event-Driven Architecture',
    'Core Architecture Components',
    'Scalable Architecture Patterns',
    'Reliability, Availability & Disaster Recovery',
    'Security, Privacy & Multi-Tenancy',
    'Advanced Distributed Architecture',
    'System Design Interview Problems',
    'Senior-Level Interview Practice & Architectural Judgement',
    'Enterprise Architecture & Principal Engineering',
    'Cross-Cutting Topics & Mastery Tracking',
  ],
  'cloud-production-engineering': [
    'Cloud Infrastructure & Model Serving',
    'DevOps, MLOps, LLMOps & AgentOps',
    'Observability & Reliability Engineering',
    'Infrastructure, Deployment & Production Operations',
    'Multi-Tenant Architecture & FinOps',
  ],
};

const fallbackCourseRows = [
  {
    slug: 'ai-assisted-software-engineering',
    title: 'AI-Assisted Software Engineering',
    description: 'Plan, build, test and review software with coding agents, reusable skills, MCP integrations and disciplined engineering workflows.',
    level: 'Foundational to advanced',
  },
  {
    slug: 'ai-engineering',
    title: 'AI Engineering',
    description: 'Build from computer science and data foundations to machine learning, deep learning, LLM applications, retrieval, agents and production AI systems.',
    level: 'Absolute beginner to expert',
  },
  {
    slug: 'system-design-architecture',
    title: 'System Design & Architecture',
    description: 'Learn to design scalable, reliable systems—from requirements and data modelling to distributed architecture, resilience and technical trade-offs.',
    level: 'Foundational to senior',
  },
  {
    slug: 'cloud-production-engineering',
    title: 'Cloud & Production Engineering',
    description: 'Deploy, secure, monitor and operate applications and AI services across cloud infrastructure and production environments.',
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
