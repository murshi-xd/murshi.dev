import { z } from 'zod';

const learningPathSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  icon: z.enum(['brain', 'network', 'workflow', 'cloud']),
  title: z.string().min(1),
  level: z.string().min(1),
  description: z.string().min(1),
  topics: z.array(z.string().min(1)).min(1),
  courseSlugs: z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
});

export type LearningPath = z.infer<typeof learningPathSchema>;

/** The four editorial learning paths shared by the homepage and Learn page. */
export const learningPaths: LearningPath[] = z.array(learningPathSchema).parse([
  {
    slug: 'ai-engineering',
    icon: 'brain',
    title: 'AI engineering',
    level: 'Core concepts to applied systems',
    description: 'Understand how LLM-powered applications are designed, connected to knowledge and tools, evaluated and operated reliably.',
    topics: ['LLM application architecture', 'RAG and retrieval', 'Agents and tool calling', 'Evaluation, safety and reliability'],
    courseSlugs: ['ai-engineering-foundations'],
  },
  {
    slug: 'system-design',
    icon: 'network',
    title: 'System design & architecture',
    level: 'Reasoning about complex systems',
    description: 'Build a strong mental model of software boundaries, distributed systems, data modelling, APIs and engineering trade-offs.',
    topics: ['Architecture fundamentals', 'Data and API design', 'Scalability and reliability', 'Technical decision-making'],
    courseSlugs: [],
  },
  {
    slug: 'ai-assisted-development',
    icon: 'workflow',
    title: 'AI-assisted development',
    level: 'Engineering workflow and judgement',
    description: 'Use coding assistants as part of a disciplined workflow: context, planning, implementation, review, testing and iteration.',
    topics: ['Problem decomposition', 'AI coding workflows', 'Code review and testing', 'Maintaining quality'],
    courseSlugs: [],
  },
  {
    slug: 'cloud-production',
    icon: 'cloud',
    title: 'Cloud & production engineering',
    level: 'From local code to real systems',
    description: 'Explore the infrastructure, security and operational practices that help applications run reliably beyond a developer laptop.',
    topics: ['Cloud foundations', 'Containers and deployment', 'Observability', 'Security and operations'],
    courseSlugs: [],
  },
]);
