import Link from 'next/link';
import { ArrowRight, BrainCircuit, Cloud, Network, Workflow, BookOpen, ExternalLink } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { learningPaths } from '@/content/learning-paths';
import { getCourses } from '@/content/courses';

export const metadata = createPageMetadata({
  title: 'Learn',
  description: 'Explore four learning paths across AI engineering, system design, AI-assisted development and cloud production engineering.',
  path: '/learn',
});

const iconByPath = {
  brain: BrainCircuit,
  network: Network,
  workflow: Workflow,
  cloud: Cloud,
};

export default function LearnPage() {
  const courses = getCourses();

  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_78%_0%,rgba(37,99,235,0.15),transparent_40%)] py-20 sm:py-24">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Learn</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Build the mental models behind the technology.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            Start with first principles, connect ideas across the stack and apply them through practical engineering. Each path brings together concepts, lessons and the decisions behind real systems.
          </p>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Four learning paths"
            title="Choose a direction. Build connected understanding."
            description="These paths reflect the areas I work in and the engineering foundations I want to make easier to understand."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {learningPaths.map((path) => {
              const Icon = iconByPath[path.icon];
              const relatedCourses = courses.filter((course) => path.courseSlugs.includes(course.slug));

              return (
                <Card key={path.slug} id={path.slug} className="scroll-mt-24 h-full border-white/10 p-7">
                  <div className="flex items-center justify-between gap-4">
                    <Icon size={23} className="text-blue-400" aria-hidden="true" />
                    <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-medium text-slate-400">
                      {path.level}
                    </span>
                  </div>
                  <h2 className="mt-6 font-heading text-xl font-semibold text-white">{path.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{path.description}</p>
                  <ul className="mt-6 grid gap-2 border-t border-white/[0.08] pt-5 text-sm text-slate-300 sm:grid-cols-2">
                    {path.topics.map((topic) => (
                      <li key={topic} className="flex items-start gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                        {topic}
                      </li>
                    ))}
                  </ul>
                  {relatedCourses.length > 0 ? (
                    <div className="mt-7 border-t border-white/[0.08] pt-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">Related course material</p>
                      <div className="mt-3 space-y-3">
                        {relatedCourses.map((course) => (
                          <div key={course.slug} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-sm font-semibold text-white">{course.title}</p>
                              <p className="mt-1 text-xs text-slate-500">{course.status === 'published' ? 'Published course' : 'In development'}</p>
                            </div>
                            <Link href={'/courses/' + course.slug} className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white">
                              View {course.title} outline <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-16 sm:py-20">
        <Container className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">Further reading</p>
            <h2 className="mt-3 font-heading text-2xl font-semibold text-white">Go deeper with documentation and references.</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              A curated collection of official documentation, technical references and tools that support the learning paths.
            </p>
          </div>
          <Link href="/resources" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500">
            <BookOpen size={16} aria-hidden="true" /> Browse resources <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/10 bg-white/[0.025] p-7 sm:p-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-blue-300">Keep exploring</p>
              <h2 className="mt-2 font-heading text-xl font-semibold text-white">Ideas and lessons from real engineering work.</h2>
              <p className="mt-2 text-sm text-slate-400">Visit the blog for technical explanations, project notes and engineering decisions.</p>
            </div>
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              Read the blog <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
