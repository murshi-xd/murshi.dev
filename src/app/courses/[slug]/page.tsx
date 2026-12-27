import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, CheckCircle2, Clock3, ListChecks } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { createPageMetadata } from '@/lib/metadata';
import { PageHero } from '@/components/shared/PageHero';
import { loadPublicCourseBySlug, loadPublicCourses } from '@/content/cms-readers';
import { breadcrumbStructuredData, serializeJsonLd, PERSON_ID } from '@/lib/site';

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
  const courseLessons = course.modules.flatMap((module) => module.lessons);
  const availableLessonCount = courseLessons.filter((lesson) => lesson.status === 'published').length;
  const comingSoonLessonCount = courseLessons.length - availableLessonCount;
  const structuredData = [
    ...(isPublished ? [{ '@context': 'https://schema.org', '@type': 'Course', name: course.title, description: course.description, provider: { '@id': PERSON_ID }, url: 'https://murshi.dev/courses/' + course.slug, educationalLevel: course.level, inLanguage: 'en-GB' }] : []),
    breadcrumbStructuredData([{ name: 'Home', path: '/' }, { name: 'Learn', path: '/learn' }, { name: course.title, path: '/courses/' + course.slug }]),
  ];

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <PageHero
        className="page-hero--compact"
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

      <section className="py-14 sm:py-18">
        <Container className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr]">
          <div>
            <Card className="course-preview-card border-amber-300/20 bg-amber-300/[0.035] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-amber-200">
                Course preview
              </p>
              <h2 className="mt-3 font-heading text-xl font-semibold text-white">
                {isPublished ? 'Ready to explore' : 'The course is taking shape'}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {isPublished
                  ? `${availableLessonCount} ${availableLessonCount === 1 ? 'lesson is' : 'lessons are'} available to explore${comingSoonLessonCount > 0 ? `, with ${comingSoonLessonCount} more coming soon` : ''}.`
                  : 'Explore the curriculum below. Lessons marked Available can be opened now; others are being prepared.'}
              </p>
            </Card>

            <div className="mt-8">
              <div className="flex items-center gap-2">
                <ListChecks size={18} className="text-blue-300" aria-hidden="true" />
                <h2 className="font-heading text-lg font-semibold text-white">Learning outcomes</h2>
              </div>
              <ul className="mt-4 space-y-3">
                {course.outcomes.map((outcome) => (
                  <li key={outcome} className="flex gap-3 text-sm leading-6 text-slate-300">
                    <CheckCircle2 size={16} className="mt-1 shrink-0 text-blue-300" aria-hidden="true" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3">
              <BookOpen size={19} className="text-blue-300" aria-hidden="true" />
              <h2 className="font-heading text-xl font-semibold text-white">Curriculum outline</h2>
            </div>
            <div className="mt-5 space-y-4">
              {course.modules.map((module, moduleIndex) => (
                <Card key={module.slug} className="border-white/10 p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className="font-mono text-xs text-blue-300">
                      {String(moduleIndex + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading text-lg font-semibold text-white">{module.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-400">{module.summary}</p>
                      <ol className="mt-5 space-y-3 border-t border-white/[0.08] pt-4">
                        {module.lessons.map((lesson) => (
                          <li key={lesson.slug} className="flex items-start gap-3">
                            {lesson.status === 'published' ? (
                              <CheckCircle2 size={15} className="mt-1 shrink-0 text-emerald-300" aria-hidden="true" />
                            ) : (
                              <Clock3 size={15} className="mt-1 shrink-0 text-slate-500" aria-hidden="true" />
                            )}
                            <div className="min-w-0">
                              {lesson.status !== 'published' ? (
                                <p className="text-sm font-medium text-slate-300">{lesson.title}</p>
                              ) : (
                                <Link
                                  href={`/courses/${course.slug}/lessons/${lesson.slug}`}
                                  className="text-sm font-semibold text-blue-300 hover:text-white"
                                >
                                  {lesson.title}
                                </Link>
                              )}
                              <p className="mt-1 text-xs leading-5 text-slate-500">{lesson.summary}</p>
                              <p className={`mt-2 text-xs font-semibold tracking-wide ${lesson.status === 'published' ? 'text-emerald-300' : 'text-slate-400'}`}>
                                {lesson.status === 'published' ? 'Available' : 'Coming soon'}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
