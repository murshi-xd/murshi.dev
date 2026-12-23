import { createPageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import { ArrowRight, BrainCircuit, Cloud, Network, Workflow } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata = createPageMetadata({
  title: 'Learn',
  description: 'Explore the engineering foundations behind AI, software architecture and production systems.',
  path: '/learn',
});

const paths = [
  {
    icon: BrainCircuit,
    title: 'AI engineering',
    level: 'Core concepts to applied systems',
    description:
      'Understand LLM application architecture, retrieval-augmented generation, tool use, agent workflows, evaluation and safety.',
    topics: ['LLM application patterns', 'RAG and retrieval', 'Agents and tool calling', 'Evaluation and reliability'],
  },
  {
    icon: Network,
    title: 'System design & architecture',
    level: 'Reasoning about complex systems',
    description:
      'Build a strong mental model of software boundaries, distributed systems, data modelling, APIs and engineering trade-offs.',
    topics: ['Architecture fundamentals', 'Data and API design', 'Scalability and reliability', 'Technical decision-making'],
  },
  {
    icon: Workflow,
    title: 'AI-assisted development',
    level: 'Engineering workflow and judgement',
    description:
      'Use coding assistants as part of a disciplined workflow: context, planning, implementation, review, testing and iteration.',
    topics: ['Problem decomposition', 'AI coding workflows', 'Code review and testing', 'Maintaining quality'],
  },
  {
    icon: Cloud,
    title: 'Cloud & production engineering',
    level: 'From local code to real systems',
    description:
      'Explore the infrastructure and operational practices that help applications run securely and reliably.',
    topics: ['Cloud foundations', 'Containers and deployment', 'Observability', 'Security fundamentals'],
  },
];

export default function LearnPage() {
  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_78%_0%,rgba(37,99,235,0.15),transparent_40%)] py-20 sm:py-24">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Learn</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Build the mental models behind the technology.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            Start with first principles, connect ideas across the stack and apply them through
            practical engineering. These learning paths define the direction of the platform.
          </p>
        </Container>
      </section>
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Learning paths"
            title="Choose a direction. Build connected understanding."
            description="Each path is designed around concepts, engineering decisions and practical application—not tool lists alone."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {paths.map(({ icon: Icon, title, level, description, topics }) => (
              <Card key={title} className="h-full border-white/10">
                <div className="flex items-center justify-between gap-4">
                  <Icon size={22} className="text-blue-400" aria-hidden="true" />
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-medium text-slate-400">
                    {level}
                  </span>
                </div>
                <h2 className="mt-6 font-heading text-xl font-semibold text-white">{title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
                <ul className="mt-6 grid gap-2 border-t border-white/[0.08] pt-5 text-sm text-slate-300 sm:grid-cols-2">
                  {topics.map((topic) => (
                    <li key={topic} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-blue-400" aria-hidden="true" />
                      {topic}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              Explore courses <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/notes" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
              Read engineering notes <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
