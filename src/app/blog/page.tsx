import Link from 'next/link';
import { ArrowRight, BookOpenText, Code2 } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';

export const metadata = createPageMetadata({
  title: 'Blog',
  description: 'Technical articles, engineering notes and practical explanations by Muhammed Murshid.',
  path: '/blog',
});

export default function BlogPage() {
  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_80%_0%,rgba(37,99,235,0.13),transparent_42%)] py-20 sm:py-24">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Blog · Engineering notes</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Ideas, explanations and lessons from building real systems.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            Technical writing on applied AI, software architecture, production engineering and the decisions that turn ideas into dependable products.
          </p>
        </Container>
      </section>
      <section className="py-16 sm:py-20">
        <Container>
          <Card className="max-w-3xl border-white/10 p-7 sm:p-9">
            <div className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-300">
              <BookOpenText size={23} aria-hidden="true" />
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">Publishing</p>
            <h2 className="mt-2 font-heading text-xl font-semibold text-white">Articles are being prepared.</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              The blog will bring together practical walkthroughs, architecture breakdowns, experiments and lessons from engineering work. Articles will be published here after they have been written and reviewed.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/learn" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">
                Explore learning paths <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
                Explore projects <Code2 size={15} aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    </PageLayout>
  );
}
