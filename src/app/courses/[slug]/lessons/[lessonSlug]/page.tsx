import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, Clock3, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import { LessonDiagram } from '@/components/learning/LessonDiagram';
import { LessonChart } from '@/components/learning/LessonChart';
import { LessonWorkedExample } from '@/components/learning/LessonWorkedExample';
import { LessonKnowledgeCheck } from '@/components/learning/LessonKnowledgeCheck';
import { LessonPractice } from '@/components/learning/LessonPractice';
import { LessonWorkedExample } from '@/components/learning/LessonWorkedExample';
import { LessonKnowledgeCheck } from '@/components/learning/LessonKnowledgeCheck';
import { applyLessonTeachingReview } from '@/content/lesson-reviews';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { createPageMetadata } from '@/lib/metadata';
import { loadPublicCourseBySlug, loadPublicLessonBySlug, loadPublicLessons, loadPublicLessonsForCourse } from '@/content/cms-readers';
import type { LessonBlock } from '@/content/lessons';
import { PageHero } from '@/components/shared/PageHero';
import { breadcrumbStructuredData, serializeJsonLd, PERSON_ID } from '@/lib/site';

type LessonPageProps = {
  params: Promise<{ slug: string; lessonSlug: string }>;
  searchParams?: Promise<{ review?: string }>;
};

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  return (await loadPublicLessons()).map((lesson) => ({
    slug: lesson.courseSlug,
    lessonSlug: lesson.slug,
  }));
}

export async function generateMetadata({ params, searchParams }: LessonPageProps): Promise<Metadata> {
  const { slug, lessonSlug } = await params;
  const search = searchParams ? await searchParams : {};
  const reviewPreview = process.env.VERCEL_ENV === 'preview' && search.review === 'teaching-v2';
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
    robots: reviewPreview || lesson.status !== 'published'
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

function LessonBlock({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case 'lead':
      return <p className="text-lg leading-8 text-slate-200">{block.text}</p>;
    case 'heading':
      return block.level === 'h2'
        ? <h2 className="font-heading text-2xl font-semibold tracking-tight text-white">{block.text}</h2>
        : <h3 className="font-heading text-xl font-semibold text-white">{block.text}</h3>;
    case 'paragraph':
      return <p className="text-sm leading-8 text-slate-300 sm:text-base">{block.text}</p>;
    case 'code':
      return (
        <figure className="overflow-hidden rounded-sm border border-white/10 bg-[#0b111a]">
          <figcaption className="border-b border-white/10 px-4 py-3 text-xs font-medium text-slate-400">
            {block.label}
          </figcaption>
          <pre className="overflow-x-auto p-4 text-xs leading-6 text-slate-200 sm:p-5 sm:text-sm">
            <code className={block.language === 'json' ? 'language-json' : block.language === 'python' ? 'language-python' : 'language-typescript'}>
              {block.code}
            </code>
          </pre>
        </figure>
      );
    case 'list': {
      const items = block.items.map((item) => (
        <li key={item} className="pl-1 text-sm leading-7 text-slate-300 sm:text-base">{item}</li>
      ));
      return block.style === 'ordered'
        ? <ol className="list-decimal space-y-3 pl-6 marker:text-blue-300">{items}</ol>
        : <ul className="list-disc space-y-3 pl-6 marker:text-blue-300">{items}</ul>;
    }
    case 'image': {
      const storageBaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
      const encodedAssetPath = block.assetPath.split('/').map(encodeURIComponent).join('/');
      const imageSrc = storageBaseUrl
        ? `${storageBaseUrl}/storage/v1/object/public/lesson-media/${encodedAssetPath}`
        : `/lesson-assets/${encodedAssetPath}`;

      return (
        <figure className="lesson-visual lesson-image">
          <div className="lesson-image-frame">
            <Image
              src={imageSrc}
              alt={block.alt}
              width={block.width}
              height={block.height}
              sizes="(max-width: 768px) 100vw, 860px"
              className="lesson-image-media"
            />
          </div>
          {block.caption ? <figcaption className="lesson-image-caption">{block.caption}</figcaption> : null}
          {block.description ? (
            <details className="lesson-image-description">
              <summary>Read image description</summary>
              <p>{block.description}</p>
            </details>
          ) : null}
        </figure>
      );
    }
    case 'diagram':
      return <LessonDiagram title={block.title} description={block.description} source={block.source} />;
    case 'chart':
      return <LessonChart block={block} />;
    case 'worked_example':
      return <LessonWorkedExample block={block} />;
    case 'knowledge_check':
      return <LessonKnowledgeCheck block={block} />;
    case 'practice':
      return <LessonPractice block={block} />;
    case 'worked_example':
      return <LessonWorkedExample block={block} />;
    case 'knowledge_check':
      return <LessonKnowledgeCheck block={block} />;
    case 'practice':
      return <LessonPractice block={block} />;
    case 'callout':
      return (
        <aside className={block.tone === 'warning'
          ? 'rounded-sm border border-amber-300/20 bg-amber-300/[0.05] p-5'
          : 'rounded-sm border border-blue-300/20 bg-blue-300/[0.05] p-5'}
        >
          <h3 className="font-semibold text-white">{block.title}</h3>
          <p className="mt-2 text-sm leading-7 text-slate-300">{block.text}</p>
        </aside>
      );
  }
}

export default async function LessonPage({ params, searchParams }: LessonPageProps) {
  const { slug, lessonSlug } = await params;
  const search = searchParams ? await searchParams : {};
  const reviewPreview = process.env.VERCEL_ENV === 'preview' && search.review === 'teaching-v2';
  const [course, sourceLesson, courseLessons] = await Promise.all([
    loadPublicCourseBySlug(slug),
    loadPublicLessonBySlug(slug, lessonSlug),
    loadPublicLessonsForCourse(slug),
  ]);

  if (!course || !sourceLesson) notFound();

  const lesson = reviewPreview ? applyLessonTeachingReview(sourceLesson) : sourceLesson;
  const isAvailable = lesson.status === 'published';
  const lessonIndex = courseLessons.findIndex((item) => item.slug === lesson.slug);
  const previousLesson = lessonIndex > 0 ? courseLessons[lessonIndex - 1] : undefined;
  const nextLesson = courseLessons[lessonIndex + 1];
  const structuredData = [
    breadcrumbStructuredData([{ name: 'Home', path: '/' }, { name: 'Learn', path: '/learn' }, { name: course.title, path: '/courses/' + course.slug }, { name: lesson.title, path: '/courses/' + course.slug + '/lessons/' + lesson.slug }]),
    ...(isAvailable ? [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: lesson.title, description: lesson.summary, learningResourceType: 'Lesson', author: { '@id': PERSON_ID }, isAccessibleForFree: true, inLanguage: 'en-GB', url: 'https://murshi.dev/courses/' + course.slug + '/lessons/' + lesson.slug, ...(lesson.publishedAt ? { datePublished: lesson.publishedAt } : {}), ...(lesson.updatedAt ? { dateModified: lesson.updatedAt } : {}) }] : []),
  ];

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <PageHero
        className="page-hero--compact"
        beforeTitle={
          <Link href={`/courses/${course.slug}`} className="page-hero-backlink">
            <ArrowLeft size={14} aria-hidden="true" /> {course.title}
          </Link>
        }
        eyebrow={
          <>
            <span className={isAvailable ? 'page-status page-status--published' : 'page-status page-status--draft'}>
              <BookOpen size={12} aria-hidden="true" /> {isAvailable ? 'Available' : 'Coming soon'}
            </span>
            <span className="page-hero-reading-time">
              <Clock3 size={14} aria-hidden="true" /> {lesson.durationMinutes} min read
            </span>
          </>
        }
        title={lesson.title}
        description={lesson.summary}
      >
        {reviewPreview ? (
          <p className="lesson-review-preview-notice">
            Teaching revision preview · not yet applied to the published Supabase lesson
          </p>
        ) : null}
        {!isAvailable ? (
          <p className="page-hero-note">
            This lesson is being prepared and will be available soon.
          </p>
        ) : null}
      </PageHero>

      <section className="py-12 sm:py-16">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
          <article aria-labelledby="lesson-content-title" className="min-w-0">
            <h2 id="lesson-content-title" className="sr-only">Lesson content</h2>
            <div className="space-y-8">
              {lesson.blocks.map((block, index) => (
                <LessonBlock key={`${block.type}-${index}`} block={block} />
              ))}
            </div>
            <div className="mt-12 border-t border-white/10 pt-7">
              <h2 className="font-heading text-xl font-semibold text-white">References and further reading</h2>
              <ul className="mt-5 space-y-4">
                {lesson.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
                    >
                      {source.title} <ExternalLink size={14} aria-hidden="true" />
                    </a>
                    <p className="mt-1 text-xs text-slate-500">{source.publisher}</p>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <aside className="lesson-sidebar self-start space-y-5">
            <Card className="h-fit border-white/10 p-5">
              <h2 className="font-heading text-base font-semibold text-white">In this lesson</h2>
              <ul className="mt-4 space-y-3">
                {lesson.outcomes.map((outcome) => (
                  <li key={outcome} className="flex gap-2 text-xs leading-6 text-slate-400">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="h-fit border-blue-300/20 bg-blue-400/[0.035] p-5">
              <h2 className="font-heading text-base font-semibold text-white">Course progress</h2>
              <p className="mt-2 text-xs leading-6 text-slate-400">
                Learner accounts and progress tracking are not connected yet.
              </p>
              <Link
                href={`/courses/${course.slug}`}
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white"
              >
                View course outline
              </Link>
            </Card>
          </aside>
        </Container>
        <Container className="mt-12">
          <nav aria-label="Lesson navigation" className="grid gap-3 border-t border-white/10 pt-7 sm:grid-cols-2">
            {previousLesson ? (
              <Link
                href={`/courses/${slug}/lessons/${previousLesson.slug}`}
                aria-label={`Previous lesson: ${previousLesson.title}`}
                className="rounded-sm border border-white/10 p-5 transition-colors hover:border-blue-300/30"
              >
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">Previous lesson:</span>
                <span className="mt-2 block text-sm font-semibold text-blue-300">{previousLesson.title}</span>
              </Link>
            ) : <span />}
            {nextLesson ? (
              <Link
                href={`/courses/${slug}/lessons/${nextLesson.slug}`}
                aria-label={`Next lesson: ${nextLesson.title}`}
                className="rounded-sm border border-white/10 p-5 text-left transition-colors hover:border-blue-300/30 sm:text-right"
              >
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">Next lesson:</span>
                <span className="mt-2 block text-sm font-semibold text-blue-300">{nextLesson.title}</span>
              </Link>
            ) : <span />}
          </nav>
        </Container>
      </section>
    </PageLayout>
  );
}
