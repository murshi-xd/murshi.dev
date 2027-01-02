import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageLayout } from '@/components/layout/PageLayout';
import { CaseStudy } from '@/components/projects/CaseStudy';
import { loadPublicCaseStudyProjects, loadPublicProjectBySlug } from '@/content/cms-readers';
import { projectSearchText } from '@/content/projects';
import { createPageMetadata } from '@/lib/metadata';
import {
  breadcrumbStructuredData,
  serializeJsonLd,
  techArticleStructuredData,
  webPageStructuredData,
} from '@/lib/site';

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
    description: projectSearchText(project),
    path: `/projects/${project.slug}`,
    image: `/projects/${project.slug}/opengraph-image`,
  });
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const studies = await loadPublicCaseStudyProjects();
  const index = studies.findIndex((candidate) => candidate.slug === slug);
  const project = studies[index];
  const study = project?.caseStudy;

  if (!project || !study) notFound();

  // The next two case studies, going back to the start at the end of the list.
  const others = [1, 2]
    .map((step) => studies[(index + step) % studies.length])
    .filter((other, position, list) => other.slug !== slug && list.indexOf(other) === position);

  const structuredData = [
    webPageStructuredData({
      path: '/projects/' + project.slug,
      name: project.title,
      description: study.introduction,
    }),
    techArticleStructuredData({
      slug: project.slug,
      title: project.title,
      description: study.introduction,
      tags: project.tags,
    }),
    breadcrumbStructuredData([
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/projects' },
      { name: project.title, path: '/projects/' + project.slug },
    ]),
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <CaseStudy project={{ ...project, caseStudy: study }} others={others} />
    </PageLayout>
  );
}
