'use client';

import Link from 'next/link';
import { Home, RotateCcw } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import { Button } from '@/components/ui/Button';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageLayout>
      <title>Something went wrong | Murshi.dev</title>
      <div className={page.page}>
        <div className={page.solo}>
          <div className={page.inner}>
            <SectionHead heading="h1" title="This page couldn’t load." motif={2}>
              The problem is on our side and may be temporary. Try again, or head back to the
              homepage.
            </SectionHead>
            <div className={page.actions}>
              <Button onClick={() => retry()}>
                <RotateCcw size={16} aria-hidden="true" /> Try again
              </Button>
              <Link href="/" className="brand-button brand-button--secondary">
                <Home size={16} aria-hidden="true" /> Go home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
