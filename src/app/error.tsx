'use client';

import Link from 'next/link';
import { Home, RotateCcw } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageLayout>
      <title>Something went wrong | Murshi.dev</title>
      <section className="flex min-h-[65vh] items-center py-20">
        <Container>
          <p className="font-mono text-sm font-semibold tracking-[0.2em] text-blue-300">
            SOMETHING WENT WRONG
          </p>
          <h1 className="mt-5 max-w-2xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            This page couldn’t load.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-slate-400">
            The problem is on our side and may be temporary. Try again, or head back to the
            homepage.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
            >
              <RotateCcw size={16} aria-hidden="true" /> Try again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
            >
              <Home size={16} aria-hidden="true" /> Go home
            </Link>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
