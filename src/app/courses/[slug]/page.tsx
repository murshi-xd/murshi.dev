import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { CurriculumExplorer } from '@/components/courses/CurriculumExplorer';
import styles from '@/components/courses/course.module.css';
import { PageLayout } from '@/components/layout/PageLayout';
import page from '@/components/shared/page.module.css';
import { FlowMotif } from '@/components/shared/SectionHead';
import { createPageMetadata } from '@/lib/metadata';
import { loadPublicCourseBySlug, loadPublicCourses } from '@/content/cms-readers';
import {
  breadcrumbStructuredData,
  serializeJsonLd,
  PERSON_ID,
  webPageStructuredData,
} from '@/lib/site';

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
    robots:
      course.status === 'published'
        ? { index: true, follow: true }
        : // Out of search, but its links to published lessons still count.
          { index: false, follow: true },
  };
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { slug } = await params;
  const course = await loadPublicCourseBySlug(slug);

  if (!course) notFound();

  const isPublished = course.status === 'published';
  const structuredData = [
    webPageStructuredData({
      path: '/courses/' + course.slug,
      name: course.title,
      description: course.description,
    }),
    ...(isPublished
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: course.title,
            description: course.description,
            provider: { '@id': PERSON_ID },
            url: 'https://murshi.dev/courses/' + course.slug,
            educationalLevel: course.level,
            inLanguage: 'en-GB',
          },
        ]
      : []),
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
      <div className={page.page}>
        <header className={styles.courseHead}>
          <div className={page.inner}>
            <Link href="/courses" className={page.back}>
              <ArrowLeft size={16} aria-hidden="true" /> All courses
            </Link>
            <div className={styles.courseTitle}>
              <FlowMotif variant={3} />
              <h1>{course.title}</h1>
              <p className={styles.courseIntro}>{course.description}</p>
              <p className={styles.courseMeta}>
                <span className={page.status} data-state={isPublished ? 'available' : undefined}>
                  {isPublished ? 'Available' : 'In development'}
                </span>
              </p>
            </div>
          </div>
        </header>

        <div className={styles.outline}>
          <div className={page.inner}>
            <CurriculumExplorer course={course} />
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
