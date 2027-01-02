import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';

export default function NotFound() {
  return (
    <PageLayout>
      <div className={page.page}>
        <div className={page.solo}>
          <div className={page.inner}>
            <SectionHead heading="h1" title="This page isn’t part of the system." motif={0}>
              The address may be incorrect, or the page may have moved. Head back to the homepage
              and continue from there.
            </SectionHead>
            <div className={page.actions}>
              <Link href="/" className="brand-button brand-button--primary">
                <Home size={16} aria-hidden="true" /> Go home
              </Link>
              <Link href="/learn" className="brand-button brand-button--secondary">
                <ArrowLeft size={16} aria-hidden="true" /> Explore learning
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
