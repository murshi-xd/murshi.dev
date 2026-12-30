import { z } from 'zod';

export const learningPathSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  icon: z.enum(['brain', 'network', 'workflow', 'cloud']),
  title: z.string().min(1),
  level: z.string().min(1),
  description: z.string().min(1),
  audience: z.string().min(1),
  outcomes: z.array(z.string().min(1)).min(2),
  topics: z.array(z.string().min(1)).min(1),
  courseSlugs: z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
});

export type LearningPath = z.infer<typeof learningPathSchema>;

/** The four editorial learning paths shared by the homepage and Learn page. */
export const learningPaths: LearningPath[] = z.array(learningPathSchema).parse([
  {
    slug: 'ai-engineering',
    icon: 'brain',
    title: 'AI Engineering',
    level: 'Foundations to production AI systems',
    description: 'Design and evaluate AI applications, from LLMs and retrieval to agents and production systems.',
    audience: 'Developers building LLM-powered features or learning how models fit into complete software products.',
    outcomes: [
      'Explain the components and boundaries of an LLM application.',
      'Decide when retrieval, tools and orchestration are appropriate.',
      'Plan evaluation, safety and operational controls for AI features.',
    ],
    topics: ['LLM application architecture', 'RAG and retrieval', 'Agents and tool calling', 'Evaluation, safety and reliability'],
    courseSlugs: ['ai-engineering'],
  },
  {
    slug: 'system-design',
    icon: 'network',
    title: 'System Design & Architecture',
    level: 'Designing reliable, scalable systems',
    description: 'Reason about system boundaries, distributed components, data, APIs and architectural trade-offs.',
    audience: 'Developers who want to move beyond individual features and reason about the systems that support them.',
    outcomes: [
      'Break a product into clear components and responsibilities.',
      'Make deliberate API, data and infrastructure choices.',
      'Evaluate reliability, scalability and complexity trade-offs.',
    ],
    topics: ['Architecture fundamentals', 'Data and API design', 'Scalability and reliability', 'Technical decision-making'],
    courseSlugs: ['system-design-architecture'],
  },
  {
    slug: 'ai-assisted-development',
    icon: 'workflow',
    title: 'AI-Assisted Software Engineering',
    level: 'Engineering with coding agents',
    description: 'Use coding agents with clear context, structured workflows, testing and human review.',
    audience: 'Software engineers using coding assistants who still want to own design quality, security and the final result.',
    outcomes: [
      'Break ambiguous work into reviewable engineering tasks.',
      'Provide useful context and constraints to coding assistants.',
      'Validate generated changes with tests, review and engineering judgement.',
    ],
    topics: ['AI coding workflows', 'Context and specifications', 'Testing and code review', 'Agent integrations'],
    courseSlugs: ['ai-assisted-software-engineering'],
  },
  {
    slug: 'cloud-production',
    icon: 'cloud',
    title: 'Cloud & Production Engineering',
    level: 'From deployment to operations',
    description: 'Deploy, secure, monitor and operate applications and AI services reliably.',
    audience: 'Developers preparing to deploy, operate and maintain applications in real environments.',
    outcomes: [
      'Explain how application components are packaged and deployed.',
      'Identify common runtime, networking, secrets and access concerns.',
      'Use logs, metrics and traces to reason about production behaviour.',
    ],
    topics: ['Cloud infrastructure', 'Containers and deployment', 'Observability and SRE', 'Security and operations'],
    courseSlugs: ['cloud-production-engineering'],
  },
]);
