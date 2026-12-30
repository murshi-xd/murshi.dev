import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/shared/PageHero';
import { createPageMetadata } from '@/lib/metadata';
import { CurriculumExplorer } from '@/components/courses/CurriculumExplorer';
import { loadPublicCourseBySlug, loadPublicCourses } from '@/content/cms-readers';
import { breadcrumbStructuredData, serializeJsonLd, PERSON_ID, webPageStructuredData } from '@/lib/site';

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  return (await loadPublicCourses()).map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await loadPublicCourseBySlug(slug);

  if (!course) {
    return createPageMetadata({
      title: 'Course not found',
      description: 'The requested course could not be found.',
      path: '/courses',
    });
  }

  return {
    ...createPageMetadata({
      title: course.title,
      description: course.description,
      path: `/courses/${course.slug}`,
    }),
    robots: course.status === 'published'
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { slug } = await params;
  const course = await loadPublicCourseBySlug(slug);

  if (!course) notFound();

  const isPublished = course.status === 'published';
  const structuredData = [
    webPageStructuredData({ path: '/courses/' + course.slug, name: course.title, description: course.description }),
    ...(isPublished ? [{
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: course.description,
      provider: { '@id': PERSON_ID },
      url: 'https://murshi.dev/courses/' + course.slug,
      educationalLevel: course.level,
      inLanguage: 'en-GB',
    }] : []),
    breadcrumbStructuredData([
      { name: 'Home', path: '/' },
      { name: 'Learn', path: '/learn' },
      { name: course.title, path: '/courses/' + course.slug },
    ]),
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PageHero
        className="page-hero--compact page-hero--course"
        beforeTitle={
          <Link href="/courses" className="page-hero-backlink">
            <ArrowLeft size={14} aria-hidden="true" /> All courses
          </Link>
        }
        eyebrow={
          <>
            <span className="page-status page-status--blue">{course.level}</span>
            <span className={isPublished ? 'page-status page-status--published' : 'page-status page-status--draft'}>
              {isPublished ? 'Available' : 'In development'}
            </span>
          </>
        }
        title={course.title}
        description={course.description}
      />
      <section className="py-10 sm:py-14">
        <Container>
          <CurriculumExplorer course={course} />
        </Container>
      </section>
    </PageLayout>
  );
}
