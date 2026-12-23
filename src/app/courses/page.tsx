import { createPageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { getCourses } from '@/content/courses';

export const metadata = createPageMetadata({
  title: 'Courses',
  description: 'Practical engineering courses from Murshi.dev.',
  path: '/courses',
});

export default function CoursesPage() {
  const courses = getCourses();

  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_80%_0%,rgba(37,99,235,0.12),transparent_42%)] py-20 sm:py-24">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Courses</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Learn concepts by building real things.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            Practical, project-oriented learning built around clear explanations and the
            engineering decisions behind each implementation.
          </p>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mb-8 flex items-center gap-3 text-xs text-slate-500">
            <BookOpen size={16} aria-hidden="true" />
            Course outlines are previews until lessons are published.
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {courses.map((course) => (
              <Card key={course.slug} className="flex h-full flex-col border-white/10 p-7">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-blue-300/20 bg-blue-400/10 text-blue-300">
                    <GraduationCap size={22} aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-200">
                    {course.status === 'published' ? 'Published' : 'In development'}
                  </span>
                </div>
                <p className="mt-6 text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
                  {course.level}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-white">
                  {course.title}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">{course.description}</p>
                <Link
                  href={`/courses/${course.slug}`}
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
                >
                  Preview course outline <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Card>
            ))}
          </div>
          <div className="mt-10 max-w-3xl rounded-2xl border border-white/10 bg-white/[0.025] p-6">
            <h2 className="font-heading text-lg font-semibold text-white">
              Lessons are not published yet.
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              The course structure is being prepared first. Lesson material, project work and
              supporting references will be reviewed before a course becomes available to learners.
            </p>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
