import Link from 'next/link';
import {
  ArrowRight,
  BrainCircuit,
  Braces,
  Compass,
  Network,
  Workflow,
} from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';

const pillars = [
  {
    icon: BrainCircuit,
    number: '01',
    title: 'AI engineering',
    description:
      'Understand how LLM applications, retrieval, agents and evaluations fit together in dependable systems.',
    topics: 'RAG · agents · evaluation',
  },
  {
    icon: Network,
    number: '02',
    title: 'Systems & architecture',
    description:
      'Learn to reason about boundaries, trade-offs, data flow, scalability and the decisions behind production software.',
    topics: 'System design · APIs · data',
  },
  {
    icon: Braces,
    number: '03',
    title: 'Building with AI',
    description:
      'Use AI tools with engineering judgement: define constraints, inspect output, test behaviour and own the result.',
    topics: 'AI-assisted development · quality',
  },
];

const destinations = [
  {
    href: '/learn',
    eyebrow: 'Start here',
    title: 'Learning paths',
    description: 'A structured way to build the concepts and engineering judgement behind modern software.',
    action: 'Explore learning',
  },
  {
    href: '/courses',
    eyebrow: 'Learn by doing',
    title: 'Courses',
    description: 'Practical, project-oriented courses are being prepared for the learning platform.',
    action: 'View courses',
  },
  {
    href: '/notes',
    eyebrow: 'Think deeper',
    title: 'Engineering notes',
    description: 'Technical explanations, design decisions and lessons from building real systems.',
    action: 'Explore notes',
  },
];

export default function HomePage() {
  return (
    <PageLayout>
      <div className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_4%,rgba(37,99,235,0.18),transparent_38%),linear-gradient(rgba(148,163,184,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.035)_1px,transparent_1px)] bg-[size:auto,48px_48px,48px_48px]"
        />
        <section className="py-20 sm:py-28 lg:py-32">
          <Container className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <div className="max-w-3xl">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
                <Compass size={14} aria-hidden="true" />
                Independent engineering education
              </p>
              <h1 className="font-heading text-5xl font-semibold leading-[1.04] tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl">
                Think like an engineer.
                <span className="mt-2 block text-blue-400">Build with AI.</span>
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                Understand the systems behind the tools. Make better technical decisions. Build
                intelligent technology that solves real problems.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/learn"
                  className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
                >
                  Explore learning <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.035] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
                >
                  View projects
                </Link>
              </div>
              <p className="mt-8 text-xs font-medium tracking-wide text-slate-500">
                AI engineering <span className="px-2 text-blue-400">/</span> Software architecture
                <span className="px-2 text-blue-400">/</span> Practical development
              </p>
            </div>

            <Card className="relative overflow-hidden border-blue-300/15 bg-slate-900/75 p-0 shadow-2xl shadow-blue-950/30">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="size-2 rounded-full bg-slate-600" />
                  <span className="size-2 rounded-full bg-slate-600" />
                  <span className="size-2 rounded-full bg-slate-600" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                  Engineering loop
                </span>
              </div>
              <div className="space-y-3 p-5 sm:p-7">
                <div className="rounded-xl border border-blue-300/20 bg-blue-400/[0.07] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-300">
                    <Compass size={15} aria-hidden="true" /> 01 / Understand
                  </div>
                  <p className="text-sm leading-6 text-slate-200">
                    Frame the problem. Identify constraints, users and the outcomes that matter.
                  </p>
                </div>
                <div className="flex justify-center text-slate-600" aria-hidden="true">↓</div>
                <div className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.045] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-cyan-300">
                    <Network size={15} aria-hidden="true" /> 02 / Design
                  </div>
                  <p className="text-sm leading-6 text-slate-200">
                    Choose the architecture, boundaries and trade-offs before reaching for tools.
                  </p>
                </div>
                <div className="flex justify-center text-slate-600" aria-hidden="true">↓</div>
                <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <Workflow size={15} aria-hidden="true" /> 03 / Build & improve
                  </div>
                  <p className="text-sm leading-6 text-slate-300">
                    Implement, test, observe and refine until the system earns trust.
                  </p>
                </div>
              </div>
              <div className="border-t border-white/10 px-5 py-3 font-mono text-[10px] text-slate-500">
                / THINK → DESIGN → BUILD → LEARN
              </div>
            </Card>
          </Container>
        </section>
      </div>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="What this platform is about"
            title="Engineering is more than writing code."
            description="The goal is to understand why a system works, where it can fail and how to make sound decisions at every layer."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {pillars.map(({ icon: Icon, number, title, description, topics }) => (
              <Card key={number} className="h-full border-white/10 transition-colors hover:border-blue-400/30">
                <div className="flex items-center justify-between">
                  <Icon size={21} className="text-blue-400" aria-hidden="true" />
                  <span className="font-mono text-xs text-slate-600">{number}</span>
                </div>
                <h2 className="mt-7 font-heading text-xl font-semibold text-white">{title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
                <p className="mt-6 border-t border-white/[0.08] pt-4 text-xs font-medium text-blue-300/80">
                  {topics}
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-24">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Explore Murshi.dev"
              title="Build understanding. Then build systems."
              description="Follow a learning path, explore practical courses or go deeper into the ideas behind software engineering."
            />
            <Link
              href="/projects"
              className="inline-flex shrink-0 items-center gap-2 pb-1 text-sm font-semibold text-blue-300 transition-colors hover:text-white"
            >
              See projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {destinations.map((destination) => (
              <Link
                key={destination.href}
                href={destination.href}
                className="group rounded-2xl border border-white/10 bg-white/[0.025] p-6 transition-all hover:-translate-y-1 hover:border-blue-400/35 hover:bg-white/[0.045] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-300">
                  {destination.eyebrow}
                </p>
                <h2 className="mt-4 font-heading text-xl font-semibold text-white">
                  {destination.title}
                </h2>
                <p className="mt-3 min-h-20 text-sm leading-7 text-slate-400">
                  {destination.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 transition-transform group-hover:translate-x-1">
                  {destination.action} <ArrowRight size={15} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="pb-20 sm:pb-28">
        <Container>
          <div className="overflow-hidden rounded-2xl border border-blue-300/20 bg-[radial-gradient(ellipse_at_90%_0%,rgba(37,99,235,0.22),transparent_45%),linear-gradient(120deg,#17243a,#111b2c)] p-7 sm:p-10 lg:p-12">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
                A better way to build
              </p>
              <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Don&apos;t just ask AI to write the code. Learn to direct the system.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Build the foundations to question outputs, understand trade-offs and take
                responsibility for what you ship.
              </p>
              <Link
                href="/learn"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
              >
                Start with the learning paths <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
