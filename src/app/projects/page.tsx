import { createPageMetadata } from '@/lib/metadata';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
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
            products, MLOps and data analysis.
          </p>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <Card key={project.slug} className="flex h-full flex-col border-white/10 p-6">
                {project.context ? (
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-300">
                    {project.context}
                  </p>
                ) : (
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Selected project
                  </p>
                )}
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
                {project.repositoryUrl ? (
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 border-t border-white/10 pt-4 text-xs font-semibold text-blue-300 transition-colors hover:text-white"
                  >
                    View repository <ExternalLink size={14} aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mt-6 border-t border-white/10 pt-4 text-xs text-slate-500">
                    Research and academic work
                  </p>
                )}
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
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
            >
              View original portfolio <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
