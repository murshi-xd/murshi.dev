import { createPageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';

export const metadata = createPageMetadata({
  title: 'Engineering Notes',
  description: 'Technical notes on AI engineering, software architecture and production systems.',
  path: '/notes',
});

export default function NotesPage() {
  return (
    <PageLayout>
      <section className="min-h-[65vh] py-20 sm:py-28">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Engineering notes</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Ideas, explanations and engineering decisions.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            A growing collection of technical writing about how systems work, why design choices
            matter and what it takes to build reliable software.
          </p>
          <Card className="mt-12 max-w-3xl border-white/10 p-7 sm:p-9">
            <div className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-300">
              <FileText size={23} aria-hidden="true" />
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">Publishing setup</p>
            <h2 className="mt-2 font-heading text-xl font-semibold text-white">No notes have been published yet.</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              The notes section is being prepared. Articles will appear here once they are written
              and checked, with references and practical examples where relevant.
            </p>
            <Link href="/learn" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
              Explore the learning paths <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Card>
        </Container>
      </section>
    </PageLayout>
  );
}
