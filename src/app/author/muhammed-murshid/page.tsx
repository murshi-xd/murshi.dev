import type { Metadata } from 'next';
import { ArrowUpRight, BriefcaseBusiness, GraduationCap } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/shared/PageHero';
import { createPageMetadata } from '@/lib/metadata';
import { loadPublicProfile } from '@/content/cms-readers';
import { personStructuredData, serializeJsonLd, webPageStructuredData } from '@/lib/site';

export const metadata: Metadata = createPageMetadata({
  title: 'About Muhammed Murshid',
  description: 'Author profile for Muhammed Murshid, a software engineer working across applied AI, software architecture, data and cloud systems.',
  path: '/author/muhammed-murshid',
});

export default async function AuthorPage() {
  const profile = await loadPublicProfile();

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd([webPageStructuredData({ path: '/author/muhammed-murshid', name: 'About Muhammed Murshid', description: 'Author profile for Muhammed Murshid, a software engineer working across applied AI, software architecture, data and cloud systems.', type: 'ProfilePage', about: 'https://murshi.dev/#person' }), { '@context': 'https://schema.org', ...personStructuredData, mainEntityOfPage: { '@id': 'https://murshi.dev/author/muhammed-murshid#webpage' } }]) }} />
      <PageHero eyebrow="Author · Muhammed Murshid" title="Engineering, applied AI and practical learning." description="I am a software engineer with a background in computer science and applied data science. I write about the design, implementation and evaluation of software systems, with a particular interest in applied AI and healthcare technology." />
      <section className="portfolio-section">
        <Container className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-white/10 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">Editorial approach</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">The material on Murshi.dev focuses on practical engineering reasoning. Articles and case studies aim to explain the problem, system boundaries, implementation choices, evidence, trade-offs and limitations. Examples are illustrative unless a project repository or another source is linked.</p>
            <p className="mt-4 text-sm leading-7 text-slate-300">Published learning material is distinguished from drafts, and unverified performance figures or project outcomes are not presented as measured results.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white" href="https://linkedin.com/in/murshidpp" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white" href="https://github.com/murshi-xd" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white" href="https://leetcode.com/u/muhammedmurshidpp/" target="_blank" rel="noopener noreferrer">LeetCode <ArrowUpRight size={14} aria-hidden="true" /></a>
            </div>
          </Card>
          <div className="space-y-5">
            <Card className="border-white/10 p-6">
              <div className="flex items-center gap-3"><BriefcaseBusiness size={19} className="text-blue-300" aria-hidden="true" /><h2 className="font-heading text-lg font-semibold text-white">Professional experience</h2></div>
              <ol className="mt-5 space-y-5">{profile.experience.map((item) => <li key={item.role + item.organisation}>
                <h3 className="text-sm font-semibold text-white">{item.role} · {item.organisation}</h3>
                <p className="mt-1 text-xs text-slate-500">{item.period}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>
              </li>)}</ol>
            </Card>
            <Card className="border-white/10 p-6">
              <div className="flex items-center gap-3"><GraduationCap size={19} className="text-blue-300" aria-hidden="true" /><h2 className="font-heading text-lg font-semibold text-white">Education</h2></div>
              <ul className="mt-5 space-y-4">{profile.education.slice(0, 2).map((item) => <li key={item.qualification}>
                <h3 className="text-sm font-semibold text-white">{item.qualification}</h3>
                <p className="mt-1 text-sm text-slate-400">{item.institution}</p>
                {item.period ? <p className="mt-1 text-xs text-slate-500">{item.period}</p> : null}
              </li>)}</ul>
            </Card>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
