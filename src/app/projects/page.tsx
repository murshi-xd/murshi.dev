import { createPageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';

export const metadata = createPageMetadata({
  title: 'Projects',
  description: 'Software and engineering projects by Muhammed Murshid.',
  path: '/projects',
});

export default function ProjectsPage() {
  return (
    <PageLayout>
      <section className="min-h-[65vh] py-20 sm:py-28">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Projects</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Engineering ideas, made tangible.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            Explore the existing portfolio for project details, implementation notes and the
            technologies behind the work.
          </p>
          <Card className="mt-12 flex max-w-3xl flex-col gap-5 border-white/10 p-7 sm:flex-row sm:items-center sm:p-9">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-300">
              <Code2 size={23} aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="font-heading text-xl font-semibold text-white">Portfolio projects</h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                The original project portfolio remains available while its content is migrated into
                the new site.
              </p>
              <Link
                href="/portfolio/index.html"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
              >
                Open existing portfolio <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Card>
          <Link href="/" className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white">
            <ArrowLeft size={15} aria-hidden="true" /> Back to home
          </Link>
        </Container>
      </section>
    </PageLayout>
  );
}
