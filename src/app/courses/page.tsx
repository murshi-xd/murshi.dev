import { createPageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';

export const metadata = createPageMetadata({
  title: 'Courses',
  description: 'Practical engineering courses from Murshi.dev.',
  path: '/courses',
});

export default function CoursesPage() {
  return (
    <PageLayout>
      <section className="min-h-[65vh] py-20 sm:py-28">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Courses</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Learn concepts by building real things.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            The course library is being structured around practical projects, clear explanations
            and the engineering decisions behind each implementation.
          </p>
          <Card className="mt-12 flex max-w-3xl flex-col gap-5 border-blue-300/20 bg-blue-400/[0.035] p-7 sm:flex-row sm:items-start sm:p-9">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-blue-300/20 bg-blue-400/10 text-blue-300">
              <GraduationCap size={24} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-blue-300">In development</p>
              <h2 className="mt-2 font-heading text-xl font-semibold text-white">No courses are published yet.</h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                I’m building the learning material before opening the catalogue. This page will list
                courses when the lessons, project work and supporting resources are ready.
              </p>
              <Link href="/learn" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
                Browse learning paths <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Card>
          <div className="mt-10 flex items-center gap-3 text-sm text-slate-500">
            <BookOpen size={17} aria-hidden="true" />
            Course content will be published here as it is completed and reviewed.
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
