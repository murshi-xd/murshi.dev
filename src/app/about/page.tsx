import { createPageMetadata } from '@/lib/metadata';
import { ArrowRight, ArrowUpRight, BrainCircuit, Code2, GraduationCap, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { profile } from '@/content/profile';

export const metadata = createPageMetadata({
  title: 'About',
  description: 'Learn about Muhammed Murshid, his experience, education and the engineering principles behind Murshi.dev.',
  path: '/about',
});

const principles = [
  { icon: BrainCircuit, title: 'Understand before building', description: 'Start with the problem, the people involved and the constraints—not a favourite tool.' },
  { icon: Code2, title: 'Make deliberate trade-offs', description: 'Choose clear boundaries, maintainable designs and solutions that fit their real context.' },
  { icon: ShieldCheck, title: 'Build for trust', description: 'Treat quality, security, evaluation, observability and human oversight as engineering concerns.' },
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
            <SectionHeading eyebrow="My background" title="Software, data and applied AI."
              description="My academic background combines computer science with applied data science. My work has since grown across product engineering, AI-enabled workflows, backend systems and cloud delivery." />
            <div className="mt-7 space-y-5 text-sm leading-7 text-slate-400">
              <p>I build production AI systems, full-stack applications and cloud-native software, with a particular interest in healthcare technology and intelligent products.</p>
              <p>At SAHA Care, I work across the product lifecycle — understanding clinical and operational needs, shaping requirements, designing agent behaviour and building the systems that support real workflows. My work spans multi-agent orchestration, retrieval-augmented generation, conversational and voice AI, backend services, analytics and cloud delivery.</p>
              <p>I care about making AI dependable, not just capable. That means thoughtful escalation and human oversight, role-aware permissions, evaluation, observability, audit trails and clear boundaries around what an agent can do. I also enjoy the business-analysis side of engineering: mapping processes, defining acceptance criteria and turning ambiguous needs into useful software.</p>
            </div>
            <Link href="/projects" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              Explore projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <Card className="h-fit border-white/10 bg-white/[0.025]">
            <div className="flex items-center gap-3">
              <GraduationCap className="text-blue-300" size={22} aria-hidden="true" />
              <h2 className="font-heading text-lg font-semibold text-white">Academic background</h2>
            </div>
            <div className="mt-6 space-y-5">
              {profile.education.slice(0, 2).map((item) => (
                <div key={item.qualification} className="border-l-2 border-blue-400/40 pl-4">
                  <h3 className="text-sm font-semibold text-white">{item.qualification}</h3>
                  <p className="mt-1 text-sm text-slate-400">{item.institution}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.period} · {item.result}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Professional focus</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Applied AI · Software architecture · Healthcare technology · Data engineering</p>
            </div>
          </Card>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Professional experience" title="Experience across product and operations."
            description="A selection of roles and responsibilities from the original portfolio." />
          <ol className="mt-10 space-y-7 border-l border-blue-300/25 pl-6">
            {profile.experience.map((item) => (
              <li key={`${item.role}-${item.organisation}`} className="relative">
                <span className="absolute -left-[1.72rem] top-1.5 size-2.5 rounded-full border-2 border-brand-navy bg-blue-300" aria-hidden="true" />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
                  <h2 className="font-heading text-lg font-semibold text-white">{item.role} · {item.organisation}</h2>
                  <p className="shrink-0 text-xs font-medium text-blue-300">{item.period}</p>
                </div>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-400">{item.description}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Engineering toolkit" title="Technologies and practices."
            description="A practical mix of AI, software, data and delivery skills from the original portfolio." />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {profile.skillGroups.map((group) => (
              <Card key={group.title} className="h-full border-white/10 p-5">
                <h2 className="font-heading text-base font-semibold text-white">{group.title}</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.skills.map((skill) => <li key={skill} className="rounded-full border border-white/10 bg-white/[0.025] px-2.5 py-1 text-[10px] text-slate-300">{skill}</li>)}
                </ul>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Selected impact" title="Engineering with measurable impact."
            description="Performance and infrastructure improvements reported in the original portfolio." />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {profile.impact.map((item) => (
              <Card key={item.headline} className="h-full border-white/10 p-5">
                <h2 className="font-heading text-xl font-semibold text-blue-300">{item.headline}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">{item.detail}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Education and credentials" title="Learning and professional development."
            description="Academic qualifications, verified certificates and professional memberships listed in the original portfolio." />
          <div className="mt-9 grid gap-4 md:grid-cols-2">
            {profile.education.slice(2).map((item) => (
              <Card key={item.qualification} className="border-white/10 p-5">
                <h2 className="font-heading text-base font-semibold text-white">{item.qualification}</h2>
                <p className="mt-2 text-sm text-slate-400">{item.institution}</p>
                {item.period ? <p className="mt-1 text-xs text-slate-500">{item.period}</p> : null}
                {item.result ? <p className="mt-1 text-xs text-slate-500">{item.result}</p> : null}
                {item.details ? <p className="mt-2 text-xs text-slate-500">{item.details}</p> : null}
              </Card>
            ))}
          </div>

          <h2 className="mt-12 font-heading text-xl font-semibold text-white">Featured certifications</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {profile.certifications.map((item) => (
              <Card key={item.title} className="flex h-full flex-col border-white/10 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-300">{item.issuer}</p>
                <h3 className="mt-3 font-heading text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-xs text-slate-500">{item.issued}</p>
                <p className="mt-3 flex-1 text-sm leading-6 text-slate-400">{item.detail}</p>
                <a href={item.url} aria-label={`Verify ${item.title}`} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 border-t border-white/10 pt-4 text-xs font-semibold text-blue-300 hover:text-white">
                  Verify credential <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </Card>
            ))}
          </div>

          <h2 className="mt-12 font-heading text-xl font-semibold text-white">Technical courses</h2>
          <div className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.025]">
            {profile.developmentCourses.map((item) => (
              <div key={item.title} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-300 hover:text-white">{item.title}</a> : <p className="text-sm font-semibold text-white">{item.title}</p>}
                  <p className="mt-1 text-xs text-slate-500">{item.provider}</p>
                </div>
                <p className="text-xs text-slate-500">{item.period}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-12 font-heading text-xl font-semibold text-white">Professional memberships</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {profile.memberships.map((item) => (
              <Card key={item.title} className="border-white/10 p-5">
                <h3 className="font-heading text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{item.organisation}</p>
                <p className="mt-1 text-xs text-slate-500">{item.period}</p>
                {item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white">View membership badge <ArrowUpRight size={14} aria-hidden="true" /></a> : null}
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Problem solving" title="Keep sharpening the fundamentals."
            description="Regular practice with data structures, algorithms and problem-solving." />
          <Card className="mt-8 flex max-w-xl items-center justify-between gap-4 border-white/10 p-5">
            <div>
              <h2 className="font-heading text-base font-semibold text-white">{profile.codingProfile.label}</h2>
              <p className="mt-1 text-sm text-slate-400">{profile.codingProfile.description}</p>
            </div>
            <a href={profile.codingProfile.url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              Open profile <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </Card>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Engineering principles" title="The way I approach the work."
            description="These principles also shape the teaching and resources published on this platform." />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="h-full border-white/10">
                <Icon size={22} className="text-blue-300" aria-hidden="true" />
                <h2 className="mt-5 font-heading text-lg font-semibold text-white">{title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
              </Card>
            ))}
          </div>
          <div className="mt-10">
            <SectionHeading eyebrow="Areas of work" title="Across the engineering stack."
              description="A practical mix of disciplines that connect application behaviour to the systems underneath." />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {focusAreas.map((area) => <li key={area} className="rounded-xl border border-white/10 bg-white/[0.025] px-4 py-4 text-sm text-slate-300"><span className="mr-3 text-blue-400" aria-hidden="true">↗</span>{area}</li>)}
            </ul>
          </div>
          <div className="mt-12 rounded-2xl border border-blue-300/20 bg-blue-400/[0.035] p-7 sm:p-9">
            <h2 className="font-heading text-2xl font-semibold text-white">Think like an engineer. Build with AI.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">The aim is not to chase every new tool. It is to understand systems well enough to choose tools wisely and build technology that solves real problems.</p>
            <Link href="/learn" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">Explore the learning paths <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
