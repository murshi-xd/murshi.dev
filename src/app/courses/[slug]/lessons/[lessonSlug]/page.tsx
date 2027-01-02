import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageLayout } from '@/components/layout/PageLayout';
import { CountChapterView } from '@/components/learning/CountChapterView';
import { LessonView } from '@/components/learning/LessonView';
import {
  loadPublicCourseBySlug,
  loadPublicLessonBySlug,
  loadPublicLessonRefs,
} from '@/content/cms-readers';
import { applyLessonTeachingReview } from '@/content/lesson-reviews';
import { loadChapterViews } from '@/lib/chapter-views';
import { createPageMetadata } from '@/lib/metadata';
import {
  breadcrumbStructuredData,
  serializeJsonLd,
  PERSON_ID,
  webPageStructuredData,
} from '@/lib/site';

type LessonPageProps = {
  params: Promise<{ slug: string; lessonSlug: string }>;
  searchParams?: Promise<{ review?: string }>;
};

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  return (await loadPublicLessonRefs()).map((lesson) => ({
    slug: lesson.courseSlug,
    lessonSlug: lesson.slug,
  }));
}

// Reading searchParams makes a page render on every request, so only previews read them.
async function isReviewPreview(searchParams: LessonPageProps['searchParams']) {
  if (process.env.VERCEL_ENV !== 'preview') return false;
  return (await searchParams)?.review === 'teaching-v2';
}

export async function generateMetadata({
  params,
  searchParams,
}: LessonPageProps): Promise<Metadata> {
  const { slug, lessonSlug } = await params;
  const reviewPreview = await isReviewPreview(searchParams);
  const [lesson, course] = await Promise.all([
    loadPublicLessonBySlug(slug, lessonSlug),
    loadPublicCourseBySlug(slug),
  ]);

  if (!lesson || !course) {
    return {
      ...createPageMetadata({
        title: 'Lesson not found',
        description: 'The requested lesson could not be found.',
        path: '/courses',
      }),
      robots: { index: false, follow: false },
    };
  }

  return {
    ...createPageMetadata({
      title: lesson.title,
      description: lesson.summary,
      path: `/courses/${course.slug}/lessons/${lesson.slug}`,
    }),
    ...(reviewPreview ? { title: `${lesson.title} · Teaching review preview` } : {}),
    robots:
      reviewPreview || lesson.status !== 'published'
        ? { index: false, follow: false }
        : { index: true, follow: true },
  };
}

export default async function LessonPage({ params, searchParams }: LessonPageProps) {
  const { slug, lessonSlug } = await params;
  const reviewPreview = await isReviewPreview(searchParams);
  const [course, sourceLesson] = await Promise.all([
    loadPublicCourseBySlug(slug),
    loadPublicLessonBySlug(slug, lessonSlug),
  ]);

  if (!course || !sourceLesson) notFound();

  const lesson = reviewPreview ? applyLessonTeachingReview(sourceLesson) : sourceLesson;
  const isAvailable = lesson.status === 'published';
  const views = isAvailable ? await loadChapterViews(course.slug, lesson.slug) : null;
  // The outline is already in course order: phase, then module, then lesson.
  const courseLessons = course.modules
    .flatMap((module) => module.lessons)
    .filter((item) => item.status === 'published');
  const lessonIndex = courseLessons.findIndex((item) => item.slug === lesson.slug);
  const previousLesson = lessonIndex > 0 ? courseLessons[lessonIndex - 1] : undefined;
  const nextLesson = lessonIndex >= 0 ? courseLessons[lessonIndex + 1] : undefined;
  const structuredData = [
    webPageStructuredData({
      path: '/courses/' + course.slug + '/lessons/' + lesson.slug,
      name: lesson.title,
      description: lesson.summary,
    }),
    breadcrumbStructuredData([
      { name: 'Home', path: '/' },
      { name: 'Learn', path: '/learn' },
      { name: course.title, path: '/courses/' + course.slug },
      { name: lesson.title, path: '/courses/' + course.slug + '/lessons/' + lesson.slug },
    ]),
    ...(isAvailable
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            '@id':
              'https://murshi.dev/courses/' +
              course.slug +
              '/lessons/' +
              lesson.slug +
              '#learning-resource',
            name: lesson.title,
            description: lesson.summary,
            learningResourceType: 'Lesson',
            author: { '@id': PERSON_ID },
            isAccessibleForFree: true,
            inLanguage: 'en-GB',
            url: 'https://murshi.dev/courses/' + course.slug + '/lessons/' + lesson.slug,
            ...(lesson.publishedAt ? { datePublished: lesson.publishedAt } : {}),
            ...(lesson.updatedAt ? { dateModified: lesson.updatedAt } : {}),
          },
        ]
      : []),
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <LessonView
        course={course}
        lesson={lesson}
        previousLesson={previousLesson}
        nextLesson={nextLesson}
        reviewPreview={reviewPreview}
        views={views}
      />
      {isAvailable && !reviewPreview ? (
        <CountChapterView course={course.slug} lesson={lesson.slug} />
      ) : null}
    </PageLayout>
  );
}
