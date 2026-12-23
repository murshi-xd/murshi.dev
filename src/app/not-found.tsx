import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';

export default function NotFound() {
  return (
    <PageLayout>
      <section className="flex min-h-[65vh] items-center py-20">
        <Container>
          <p className="font-mono text-sm font-semibold tracking-[0.2em] text-blue-300">404 / NOT FOUND</p>
          <h1 className="mt-5 max-w-2xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            This page isn’t part of the system.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-slate-400">
            The address may be incorrect, or the page may have moved. Head back to the homepage
            and continue from there.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
            >
              <Home size={16} aria-hidden="true" /> Go home
            </Link>
            <Link
              href="/learn"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
            >
              <ArrowLeft size={16} aria-hidden="true" /> Explore learning
            </Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
