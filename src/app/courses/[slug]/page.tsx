import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, CheckCircle2, CircleDashed, ListChecks } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { createPageMetadata } from '@/lib/metadata';
import { getCourseBySlug, getCourses } from '@/content/courses';

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getCourses().map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseBySlug(slug);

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
  const course = getCourseBySlug(slug);

  if (!course) notFound();

  const isPublished = course.status === 'published';

  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_80%_0%,rgba(37,99,235,0.14),transparent_42%)] py-16 sm:py-20">
        <Container>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white"
          >
            <ArrowLeft size={14} aria-hidden="true" /> All courses
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-blue-300/20 bg-blue-300/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-200">
              {course.level}
            </span>
            <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-200">
              {isPublished ? 'Published' : 'In development'}
            </span>
          </div>
          <h1 className="mt-5 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {course.title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">{course.description}</p>
        </Container>
      </section>

      <section className="py-14 sm:py-18">
        <Container className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr]">
          <div>
            <Card className="border-amber-300/20 bg-amber-300/[0.035] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-amber-200">
                Course preview
              </p>
              <h2 className="mt-3 font-heading text-xl font-semibold text-white">
                {isPublished ? 'Course available' : 'The outline is in development'}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {isPublished
                  ? 'Published lesson content is listed below.'
                  : 'This course is in development. Draft lesson previews are available for review; no lessons are published and enrolment is not available yet.'}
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
                              <CircleDashed size={15} className="mt-1 shrink-0 text-slate-500" aria-hidden="true" />
                            )}
                            <div className="min-w-0">
                              {lesson.status === 'planned' ? (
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
                              <p className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${lesson.status === 'published' ? 'text-emerald-300' : lesson.status === 'draft' ? 'text-amber-200' : 'text-slate-600'}`}>
                                {lesson.status}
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
