import Link from 'next/link';
import {
  ArrowRight,
  BrainCircuit,
  BriefcaseBusiness,
  Cloud,
  Code2,
  ExternalLink,
  GraduationCap,
  Mail,
  Network,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getProjects } from '@/content/projects';
import { profile } from '@/content/profile';
import { learningPaths } from '@/content/learning-paths';

const principles = [
  { number: '01', title: 'Understand', detail: 'Map the problem, users, workflows and constraints before choosing a solution.' },
  { number: '02', title: 'Design', detail: 'Shape the architecture, data flows, permissions and human touchpoints.' },
  { number: '03', title: 'Build', detail: 'Develop maintainable services, interfaces, integrations and AI workflows.' },
  { number: '04', title: 'Evaluate', detail: 'Test behaviour, measure quality and examine failure paths and edge cases.' },
  { number: '05', title: 'Operate', detail: 'Deploy, observe, learn from usage and improve the system over time.' },
];

const iconByPath = {
  brain: BrainCircuit,
  network: Network,
  workflow: Workflow,
  cloud: Cloud,
};

export default function HomePage() {
  const featuredProjects = getProjects().slice(0, 3);

  return (
    <PageLayout>
      <section className="relative isolate overflow-hidden border-b border-white/[0.07]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_4%,rgba(37,99,235,0.18),transparent_38%),linear-gradient(rgba(148,163,184,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.035)_1px,transparent_1px)] bg-[size:auto,48px_48px,48px_48px]" />
        <Container className="grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:py-32">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
              Software Engineer · Applied AI · Cloud & Data
            </p>
            <h1 className="font-heading text-5xl font-semibold leading-[1.04] tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl">
              Building intelligent systems for the real world.
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              I’m Muhammed Murshid. I build production AI systems, full-stack applications and cloud-native software, with a particular interest in healthcare technology and intelligent products.
            </p>
            <p className="mt-5 font-heading text-lg font-semibold text-blue-300">
              Think like an engineer. Build with AI.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/projects" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300">
                Explore my work <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/learn" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.035] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300">
                Explore learning paths
              </Link>
            </div>
            <p className="mt-8 text-xs font-medium tracking-wide text-slate-500">
              AI engineering <span className="px-2 text-blue-400">/</span> Software architecture <span className="px-2 text-blue-400">/</span> Practical development
            </p>
          </div>

          <Card className="relative overflow-hidden border-blue-300/15 bg-slate-900/75 p-0 shadow-2xl shadow-blue-950/30">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="size-2 rounded-full bg-slate-600" />
                <span className="size-2 rounded-full bg-slate-600" />
                <span className="size-2 rounded-full bg-slate-600" />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Engineering approach</span>
            </div>
            <div className="space-y-3 p-5 sm:p-7">
              {principles.map((principle) => (
                <div key={principle.number} className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                  <div className="mb-2 flex items-center gap-3">
                    <span className="font-mono text-xs text-blue-300">{principle.number}</span>
                    <h2 className="text-sm font-semibold text-white">{principle.title}</h2>
                  </div>
                  <p className="text-xs leading-6 text-slate-400">{principle.detail}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 px-5 py-3 font-mono text-[10px] text-slate-500">/ UNDERSTAND → DESIGN → BUILD → EVALUATE → OPERATE</div>
          </Card>
        </Container>
      </section>

      <section id="about" className="scroll-mt-24 py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="About · 01"
                title="Software, data and applied AI."
                description="A practical engineering approach grounded in experimentation, delivery and continuous improvement."
              />
              <div className="mt-7 space-y-5 text-sm leading-7 text-slate-400">
                <p>
                  I’m a Software Engineer with an MSc in Applied Data Science and a B.Eng in Computer Science. I build production AI systems, full-stack applications and cloud-native software, with a particular interest in healthcare technology and intelligent products.
                </p>
                <p>
                  At SAHA Care, I work across the product lifecycle — understanding clinical and operational needs, shaping requirements, designing agent behaviour and building the systems that support real workflows. My work spans multi-agent orchestration, retrieval-augmented generation, conversational and voice AI, backend services, analytics and cloud delivery.
                </p>
                <p>
                  I care about making AI dependable, not just capable. That means thoughtful escalation and human oversight, role-aware permissions, evaluation, observability, audit trails and clear boundaries around what an agent can do.
                </p>
                <p>
                  I also enjoy the business-analysis side of engineering: mapping processes, defining acceptance criteria and turning ambiguous needs into useful software.
                </p>
              </div>
              <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.025] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">Areas of interest</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  Agentic AI · Multi-agent systems · Hybrid RAG · Secure healthcare software · Cloud platforms · Data engineering · AI observability
                </p>
              </div>
            </div>

            <div>
              <div className="mb-6 flex items-center gap-3">
                <BriefcaseBusiness size={20} className="text-blue-300" aria-hidden="true" />
                <h2 className="font-heading text-xl font-semibold text-white">Professional journey</h2>
              </div>
              <ol className="space-y-6 border-l border-blue-300/25 pl-6">
                {profile.experience.map((item) => (
                  <li key={item.role + item.organisation} className="relative">
                    <span className="absolute -left-[29px] top-1.5 size-2 rounded-full bg-blue-400 ring-4 ring-[#10151f]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-white">{item.role} · {item.organisation}</h3>
                    <p className="mt-1 text-xs text-blue-300">{item.period}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      <section id="platform" className="border-y border-white/[0.07] bg-white/[0.018] py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="The platform · 02"
            title="Engineering is more than writing code."
            description="Murshi.dev is where I share what I learn about AI, software architecture and production engineering — through visual explanations, practical demonstrations and real projects."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Card className="h-full border-white/10">
              <BrainCircuit size={22} className="text-blue-300" aria-hidden="true" />
              <h3 className="mt-5 font-heading text-lg font-semibold text-white">Understand the system</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">Go beyond tools and prompts. Understand the components, boundaries, data flows and decisions underneath a working product.</p>
            </Card>
            <Card className="h-full border-white/10">
              <Network size={22} className="text-blue-300" aria-hidden="true" />
              <h3 className="mt-5 font-heading text-lg font-semibold text-white">Make sound decisions</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">Compare approaches, understand trade-offs and choose designs that fit real constraints rather than following trends.</p>
            </Card>
            <Card className="h-full border-white/10">
              <ShieldCheck size={22} className="text-blue-300" aria-hidden="true" />
              <h3 className="mt-5 font-heading text-lg font-semibold text-white">Build for trust</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">Treat quality, security, evaluation, observability and human oversight as part of engineering from the beginning.</p>
            </Card>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/learn" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              Explore the learning paths <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
              Read the blog <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>

      <section id="learning-paths" className="scroll-mt-24 py-20 sm:py-24">
        <Container>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Learning paths · 03"
              title="Build understanding. Then build systems."
              description="Four connected paths through the concepts and practices behind modern software engineering."
            />
            <Link href="/learn" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              View all learning paths <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {learningPaths.map((path) => {
              const Icon = iconByPath[path.icon];
              return (
                <Card key={path.slug} className="h-full border-white/10 transition-colors hover:border-blue-400/30">
                  <div className="flex items-center justify-between">
                    <Icon size={22} className="text-blue-300" aria-hidden="true" />
                    <span className="font-mono text-[10px] text-slate-600">{path.level}</span>
                  </div>
                  <h3 className="mt-6 font-heading text-xl font-semibold text-white">{path.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{path.description}</p>
                  <ul className="mt-5 grid gap-2 border-t border-white/[0.08] pt-4 text-xs text-slate-300 sm:grid-cols-2">
                    {path.topics.map((topic) => <li key={topic}>{topic}</li>)}
                  </ul>
                  <Link href={'/learn#' + path.slug} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
                    Explore this path <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-20 sm:py-24">
        <Container>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Selected work · 04"
              title="Ideas tested in real projects."
              description="A selection of work across applied machine learning, AI products, MLOps and data analysis."
            />
            <Link href="/projects" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              All projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <Card key={project.slug} className="flex h-full flex-col border-white/10">
                {project.context ? <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-300">{project.context}</p> : null}
                <h3 className="mt-3 font-heading text-lg font-semibold text-white">{project.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">{project.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((tag) => <span key={tag} className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-slate-400">{tag}</span>)}
                </div>
                {project.repositoryUrl ? (
                  <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white">
                    View repository <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : null}
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section id="approach" className="py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="How I work · 05"
            title="Good engineering makes complexity usable."
            description="From understanding the problem to operating the solution, I focus on clear decisions, reliable delivery and systems that can evolve."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {principles.map((principle) => (
              <Card key={principle.number} className="border-white/10 p-5">
                <span className="font-mono text-xs text-blue-300">{principle.number}</span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-white">{principle.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{principle.detail}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Engineering impact · 06"
            title="Engineering with measurable impact."
            description="Selected delivery and infrastructure improvements from my professional work."
          />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {profile.impact.map((item) => (
              <Card key={item.headline} className="border-white/10">
                <p className="font-heading text-2xl font-semibold tracking-tight text-blue-300">{item.headline}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.detail}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section id="expertise" className="py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Expertise · 07"
            title="An engineering toolkit across the stack."
            description="Technologies and methods used across AI product development, software engineering, data and delivery."
          />
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {profile.skillGroups.map((group) => (
              <Card key={group.title} className="h-full border-white/10 p-5">
                <h3 className="text-sm font-semibold text-white">{group.title}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-400">{group.skills.join(' · ')}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section id="education" className="border-y border-white/[0.07] bg-white/[0.018] py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Background · 08"
            title="Education and professional development."
            description="Academic qualifications, recognised credentials and ongoing learning."
          />
          <div className="mt-9 grid gap-4 lg:grid-cols-2">
            <Card className="border-white/10">
              <div className="flex items-center gap-3">
                <GraduationCap size={21} className="text-blue-300" aria-hidden="true" />
                <h3 className="font-heading text-lg font-semibold text-white">Academic background</h3>
              </div>
              <div className="mt-6 space-y-5">
                {profile.education.slice(0, 2).map((item) => (
                  <div key={item.qualification} className="border-l-2 border-blue-400/60 pl-4">
                    <p className="font-semibold text-white">{item.qualification}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.institution}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.period} · {item.result}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="border-white/10">
              <div className="flex items-center gap-3">
                <ShieldCheck size={21} className="text-blue-300" aria-hidden="true" />
                <h3 className="font-heading text-lg font-semibold text-white">Selected credentials</h3>
              </div>
              <ul className="mt-5 space-y-4">
                {profile.certifications.map((item) => (
                  <li key={item.title}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
                      {item.title} <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    <p className="mt-1 text-xs text-slate-500">{item.issuer} · {item.issued}</p>
                  </li>
                ))}
                {profile.memberships.slice(0, 1).map((item) => (
                  <li key={item.title}>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.organisation} · {item.period}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {profile.education.slice(2).map((item) => (
              <Card key={item.qualification} className="border-white/10 p-5">
                <h3 className="font-semibold text-white">{item.qualification}</h3>
                <p className="mt-2 text-sm text-slate-400">{item.institution}</p>
                {item.period ? <p className="mt-1 text-xs text-slate-500">{item.period}</p> : null}
                {item.result ? <p className="mt-1 text-xs text-slate-500">{item.result}</p> : null}
                {item.details ? <p className="mt-2 text-xs text-slate-500">{item.details}</p> : null}
              </Card>
            ))}
          </div>
          <div className="mt-8">
            <details className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
              <summary className="cursor-pointer text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300">
                Additional courses, memberships and coding profile
              </summary>
              <div className="mt-5 grid gap-8 lg:grid-cols-2">
                <div>
                  <h3 className="font-semibold text-white">Technical courses</h3>
                  <ul className="mt-3 space-y-3">
                    {profile.developmentCourses.map((item) => (
                      <li key={item.title} className="text-sm">
                        {item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-300 hover:text-white">{item.title}</a> : <span className="text-slate-200">{item.title}</span>}
                        <span className="mt-1 block text-xs text-slate-500">{item.provider} · {item.period}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-white">Professional memberships</h3>
                  <ul className="mt-3 space-y-3">
                    {profile.memberships.map((item) => (
                      <li key={item.title} className="text-sm text-slate-200">
                        {item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-300 hover:text-white">{item.title}</a> : item.title}
                        <span className="mt-1 block text-xs text-slate-500">{item.organisation} · {item.period}</span>
                      </li>
                    ))}
                  </ul>
                  <h3 className="mt-7 font-semibold text-white">Problem-solving</h3>
                  <a href={profile.codingProfile.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
                    {profile.codingProfile.label} <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <p className="mt-1 text-xs text-slate-500">{profile.codingProfile.description}</p>
                </div>
              </div>
            </details>
          </div>
        </Container>
      </section>

      <section id="contact" className="py-16 sm:py-20">
        <Container>
          <div className="rounded-2xl border border-blue-300/20 bg-[radial-gradient(ellipse_at_90%_0%,rgba(37,99,235,0.18),transparent_45%),linear-gradient(120deg,#17243a,#111b2c)] p-7 sm:p-10">
            <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">Contact · 09</p>
                <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-white">Always learning. Always building.</h2>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  I enjoy connecting with people working on AI systems, healthcare technology, data-driven products and thoughtful software engineering.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <a href="mailto:muhammedmurshidpp0@gmail.com" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-500">
                  <Mail size={15} aria-hidden="true" /> Email
                </a>
                <a href="https://linkedin.com/in/murshidpp" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-3 text-sm font-semibold text-white hover:border-white/30">
                  <BriefcaseBusiness size={15} aria-hidden="true" /> LinkedIn
                </a>
                <a href="https://github.com/murshi-xd" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-3 text-sm font-semibold text-white hover:border-white/30">
                  <Code2 size={15} aria-hidden="true" /> GitHub
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
