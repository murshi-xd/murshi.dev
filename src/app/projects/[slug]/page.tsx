import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { notFound } from 'next/navigation';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { createPageMetadata } from '@/lib/metadata';
import { PageHero } from '@/components/shared/PageHero';
import { loadPublicCaseStudyProjects, loadPublicProjectBySlug } from '@/content/cms-readers';
import { breadcrumbStructuredData, serializeJsonLd, techArticleStructuredData, webPageStructuredData } from '@/lib/site';

type ProjectDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  return (await loadPublicCaseStudyProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await loadPublicProjectBySlug(slug);

  if (!project?.caseStudy) {
    return createPageMetadata({
      title: 'Project not found',
      description: 'The requested engineering case study could not be found.',
      path: '/projects',
    });
  }

  return createPageMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = await loadPublicProjectBySlug(slug);

  if (!project?.caseStudy) notFound();

  const study = project.caseStudy;
  const structuredData = [
    webPageStructuredData({ path: '/projects/' + project.slug, name: project.title, description: study.introduction }),
    techArticleStructuredData({ slug: project.slug, title: project.title, description: study.introduction, tags: project.tags }),
    breadcrumbStructuredData([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }, { name: project.title, path: '/projects/' + project.slug }]),
  ];

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <PageHero
        className="page-hero--compact"
        beforeTitle={
          <Link href="/projects" className="page-hero-backlink">
            <ArrowLeft size={14} aria-hidden="true" /> All projects
          </Link>
        }
        eyebrow={project.context ?? 'Engineering case study'}
        title={project.title}
        description={study.introduction}
      >
        <ul aria-label="Project technologies" className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li key={tag} className="page-tag">{tag}</li>
          ))}
        </ul>
      </PageHero>

      <section className="py-14 sm:py-18">
        <Container>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="h-full border-white/10 p-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-300">The challenge</p>
              <h2 className="mt-3 font-heading text-2xl font-semibold text-white">What needed to be solved?</h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">{study.challenge}</p>
            </Card>
            <Card className="h-full border-white/10 p-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-300">Project overview</p>
              <h2 className="mt-3 font-heading text-2xl font-semibold text-white">What the project brings together</h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">{project.summary}</p>
              {project.repositoryUrl ? (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
                >
                  Explore source repository <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : null}
            </Card>
          </div>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-14 sm:py-18">
        <Container>
          <SectionHeading
            eyebrow="Engineering approach"
            title="How the work was structured."
            description="The steps below describe the implementation and workflow documented in the project source."
          />
          <ol className="mt-9 grid gap-4 md:grid-cols-2">
            {study.approach.map((step, index) => (
              <li key={step.title}>
                <Card className="h-full border-white/10 p-6">
                  <p className="font-mono text-xs text-blue-300">{String(index + 1).padStart(2, '0')}</p>
                  <h3 className="mt-4 font-heading text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{step.detail}</p>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-14 sm:py-18">
        <Container>
          <SectionHeading
            eyebrow="System design"
            title="The main building blocks."
            description="A high-level view of the components and responsibilities evidenced by the project."
          />
          <ol className="mt-9 space-y-3">
            {study.architecture.map((layer, index) => (
              <li key={layer.layer}>
                <div className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-5 sm:grid-cols-[56px_220px_1fr] sm:items-start sm:gap-5">
                  <span className="font-mono text-xs text-blue-300">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="font-semibold text-white">{layer.layer}</h3>
                  <p className="text-sm leading-7 text-slate-400">{layer.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-y border-white/[0.07] bg-white/[0.018] py-14 sm:py-18">
        <Container className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading
              eyebrow="Evidence and observations"
              title="What the available project artefacts support."
              description="These points are grounded in the repository and project documentation; they are not claims of a measured production impact."
            />
            <ul className="mt-7 space-y-3">
              {study.evidence.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-7 text-slate-300">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Card className="h-fit border-amber-300/20 bg-amber-300/[0.025] p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-amber-200">Scope and limitations</p>
            <ul className="mt-4 space-y-3">
              {study.limitations.map((item) => (
                <li key={item} className="text-sm leading-7 text-slate-300">{item}</li>
              ))}
            </ul>
          </Card>
        </Container>
      </section>

      <section className="py-14 sm:py-18">
        <Container>
          <Card className="border-blue-300/20 bg-[radial-gradient(ellipse_at_90%_0%,rgba(37,99,235,0.14),transparent_50%),linear-gradient(120deg,#17243a,#111b2c)] p-7 sm:p-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-blue-300">Engineering reflection</p>
            <h2 className="mt-3 font-heading text-2xl font-semibold text-white">The takeaway</h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">{study.takeaway}</p>
            <div className="mt-7 flex flex-wrap gap-4">
              {project.repositoryUrl ? (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  View source code <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : null}
              <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white">
                Back to all projects <ArrowLeft size={14} aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    </PageLayout>
  );
}
