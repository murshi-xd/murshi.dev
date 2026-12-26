import { createPageMetadata } from '@/lib/metadata';
import { ArrowUpRight, BookOpenText, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { getProjects } from '@/content/projects';

export const metadata = createPageMetadata({
  title: 'Projects',
  description: 'Selected software, applied AI, machine-learning and data projects by Muhammed Murshid.',
  path: '/projects',
});

export default function ProjectsPage() {
  const projects = getProjects();

  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_80%_0%,rgba(37,99,235,0.14),transparent_42%)] py-20 sm:py-24">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">
            Selected work · {projects.length} projects
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Engineering ideas, made tangible.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            A selection of independent and academic work across applied machine learning, AI
            products, MLOps and data analysis. Detailed case studies explain the problem, design
            choices and evidence behind selected projects.
          </p>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <Card key={project.slug} className="flex h-full flex-col border-white/10 p-6">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-300">
                    {project.context ?? (project.caseStudy ? 'Engineering case study' : 'Selected project')}
                  </p>
                  {project.caseStudy ? (
                    <span className="shrink-0 rounded-full border border-blue-300/20 bg-blue-300/[0.06] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-blue-200">
                      Case study
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-4 font-heading text-xl font-semibold leading-snug text-white">
                  {project.title}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">
                  {project.summary}
                </p>
                <ul aria-label={`Technologies for ${project.title}`} className="mt-6 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-blue-300/15 bg-blue-300/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-300"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-4">
                  {project.caseStudy ? (
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-blue-300 transition-colors hover:text-white"
                    >
                      <BookOpenText size={14} aria-hidden="true" /> Read case study
                    </Link>
                  ) : null}
                  {project.repositoryUrl ? (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-slate-400 transition-colors hover:text-white"
                    >
                      View repository <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : null}
                  {!project.caseStudy && !project.repositoryUrl ? (
                    <p className="text-xs text-slate-500">Research and academic work</p>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <h2 className="font-heading text-lg font-semibold text-white">
                More of my engineering background
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                The original portfolio remains available with experience, education and professional details.
              </p>
            </div>
            <Link
              href="/portfolio/index.html"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
            >
              View original portfolio <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
