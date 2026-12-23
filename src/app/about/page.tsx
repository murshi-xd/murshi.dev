import { createPageMetadata } from '@/lib/metadata';
import { ArrowRight, BrainCircuit, Code2, GraduationCap, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata = createPageMetadata({
  title: 'About',
  description: 'Learn about Muhammed Murshid and the engineering principles behind Murshi.dev.',
  path: '/about',
});

const principles = [
  {
    icon: BrainCircuit,
    title: 'Understand before building',
    description: 'Start with the problem, the people involved and the constraints—not a favourite tool.',
  },
  {
    icon: Code2,
    title: 'Make deliberate trade-offs',
    description: 'Choose clear boundaries, maintainable designs and solutions that fit their real context.',
  },
  {
    icon: ShieldCheck,
    title: 'Build for trust',
    description: 'Treat quality, security, evaluation, observability and human oversight as engineering concerns.',
  },
];

const focusAreas = [
  'AI applications and agent workflows',
  'Retrieval-augmented generation',
  'Backend services and API design',
  'Full-stack product development',
  'Data and machine-learning systems',
  'Cloud infrastructure and delivery',
];

export default function AboutPage() {
  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_80%_0%,rgba(37,99,235,0.15),transparent_42%)] py-20 sm:py-24">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">About</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Engineering is how I turn complex ideas into useful systems.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            I’m Muhammed Murshid, a software engineer working across applied AI, full-stack
            development, data and cloud systems. Murshi.dev is where I share what I learn and make
            complex engineering concepts easier to understand.
          </p>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="My background"
              title="Software, data and applied AI."
              description="My academic background combines computer science with applied data science. My work has since grown across product engineering, AI-enabled workflows, backend systems and cloud delivery."
            />
            <div className="mt-7 space-y-5 text-sm leading-7 text-slate-400">
              <p>
                At SAHA Care, I work on software for healthcare workflows, bringing together
                application engineering, AI orchestration, retrieval, integrations, analytics and
                infrastructure. The work starts with understanding operational needs and continues
                through design, implementation, evaluation and ongoing improvement.
              </p>
              <p>
                I’m interested in the engineering behind dependable AI products: how models connect
                to data and tools, how permissions shape what systems can do, how to evaluate
                behaviour, and how people stay informed and in control.
              </p>
              <p>
                Before this, I worked on full-stack applications, data workflows and reporting.
                Those experiences shaped a practical approach: understand the context, make the
                trade-offs explicit and deliver something that can be maintained.
              </p>
            </div>
            <Link
              href="/projects"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
            >
              Explore projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <Card className="h-fit border-white/10 bg-white/[0.025]">
            <div className="flex items-center gap-3">
              <GraduationCap className="text-blue-300" size={22} aria-hidden="true" />
              <h2 className="font-heading text-lg font-semibold text-white">Academic background</h2>
            </div>
            <div className="mt-6 space-y-5">
              <div className="border-l-2 border-blue-400/60 pl-4">
                <h3 className="text-sm font-semibold text-white">MSc Applied Data Science</h3>
                <p className="mt-1 text-sm text-slate-400">University of Central Lancashire · UK</p>
              </div>
              <div className="border-l-2 border-white/15 pl-4">
                <h3 className="text-sm font-semibold text-white">B.Eng Computer Science</h3>
                <p className="mt-1 text-sm text-slate-400">Visvesvaraya Technological University · India</p>
              </div>
            </div>
            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                Professional focus
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Applied AI · Software architecture · Healthcare technology · Data engineering
              </p>
            </div>
          </Card>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Engineering principles"
            title="The way I approach the work."
            description="These principles also shape the teaching and resources published on this platform."
          />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="h-full border-white/10">
                <Icon size={22} className="text-blue-300" aria-hidden="true" />
                <h2 className="mt-5 font-heading text-lg font-semibold text-white">{title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Areas of work"
            title="Across the engineering stack."
            description="A practical mix of disciplines that connect application behaviour to the systems underneath."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {focusAreas.map((area) => (
              <li key={area} className="rounded-xl border border-white/10 bg-white/[0.025] px-4 py-4 text-sm text-slate-300">
                <span className="mr-3 text-blue-400" aria-hidden="true">↗</span>
                {area}
              </li>
            ))}
          </ul>
          <div className="mt-12 rounded-2xl border border-blue-300/20 bg-blue-400/[0.035] p-7 sm:p-9">
            <h2 className="font-heading text-2xl font-semibold text-white">
              Think like an engineer. Build with AI.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
              The aim is not to chase every new tool. It is to understand systems well enough to
              choose tools wisely and build technology that solves real problems.
            </p>
            <Link href="/learn" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              Explore the learning paths <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
