import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpenText, Braces, FlaskConical, Network, Workflow } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PageHero } from '@/components/shared/PageHero';
import { loadPublicArticles } from '@/content/cms-readers';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';

export const metadata = createPageMetadata({
  title: 'Engineering Blog',
  description: 'Practical articles by Muhammed Murshid on applied AI, RAG architecture, agent workflows, software engineering and production systems.',
  path: '/blog',
});

const editorialThemes = [
  { icon: Network, title: 'Architecture breakdowns', detail: 'System boundaries, data flows, APIs and engineering trade-offs.' },
  { icon: Workflow, title: 'Build notes', detail: 'Implementation choices, debugging, integrations and lessons from real projects.' },
  { icon: FlaskConical, title: 'Experiments and evaluation', detail: 'How models, retrieval systems and engineering ideas are tested using evidence.' },
  { icon: Braces, title: 'Production engineering', detail: 'Deployment, reliability, security, observability and operating real systems.' },
];

export default async function BlogPage() {
  const articles = await loadPublicArticles();
  const hasDrafts = articles.some((article) => article.status !== 'published');
  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(webPageStructuredData({ path: '/blog', name: 'Engineering Blog', description: 'Practical articles by Muhammed Murshid on applied AI, software architecture, engineering workflows and production systems.' })) }} />
      <PageHero eyebrow="Engineering blog · Applied AI · Software systems" title="Notes from designing, building and improving real systems." description={hasDrafts ? "Three technical article drafts prepared for editorial review. They will remain out of search indexing until reviewed and approved for publication." : "Practical articles by Muhammed Murshid on applied AI, software architecture, engineering workflows and production systems."} />
      <section className="portfolio-section">
        <Container>
          <SectionHeading eyebrow="Latest articles" title="Learn from the engineering decisions." description={hasDrafts ? "Technical article drafts prepared for editorial review. They are kept out of search indexing until reviewed and approved for publication." : "Published engineering notes, with sources and practical examples."} />
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {articles.length > 0 ? articles.map((article) => <Card key={article.slug} className="flex h-full flex-col border-white/10 p-6">
              <p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${article.status === 'published' ? 'text-blue-300' : 'text-amber-200'}`}>{article.status === 'published' ? article.category : `Draft for review · ${article.category}`}</p>
              <h2 className="mt-4 font-heading text-xl font-semibold leading-snug text-white">{article.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">{article.description}</p>
              <ul className="mt-5 flex flex-wrap gap-2">{article.tags.slice(0, 3).map((tag) => <li key={tag} className="page-tag">{tag}</li>)}</ul>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs text-slate-400">{article.status === 'published' ? 'Published by Muhammed Murshid' : 'Prepared for editorial review · Proposed author: Muhammed Murshid'}</p>
                <Link href={'/blog/' + article.slug} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">Read article <ArrowRight size={14} aria-hidden="true" /></Link>
              </div>
            </Card>) : <Card className="border-white/10 p-6 sm:p-8"><h2 className="font-heading text-xl font-semibold text-white">New engineering notes are in preparation.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">Articles will appear here when they have been reviewed and published. In the meantime, explore the learning paths and project case studies.</p><div className="mt-5 flex flex-wrap gap-4"><Link href="/learn" className="text-sm font-semibold text-blue-300 hover:text-white">Explore learning paths <ArrowRight size={14} className="inline" aria-hidden="true" /></Link><Link href="/projects" className="text-sm font-semibold text-blue-300 hover:text-white">View project case studies <ArrowRight size={14} className="inline" aria-hidden="true" /></Link></div></Card>}
          </div>
        </Container>
      </section>
      <section className="portfolio-section portfolio-section--alternate">
        <Container>
          <SectionHeading eyebrow="Editorial focus" title="What the blog covers." description="The writing stays close to practical engineering and makes the evidence behind each claim visible." />
          <div className="blog-theme-grid">{editorialThemes.map(({ icon: Icon, title, detail }, index) => <Card key={title} className="blog-theme-card">
            <div className="blog-theme-top"><Icon size={22} className="text-blue-300" aria-hidden="true" /><span>{String(index + 1).padStart(2, '0')}</span></div>
            <h3>{title}</h3><p>{detail}</p>
          </Card>)}</div>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link href="/learn" className="brand-button brand-button--secondary">Explore learning paths <ArrowRight size={15} aria-hidden="true" /></Link>
            <Link href="/projects" className="text-link">Explore project case studies <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link href="/author/muhammed-murshid" className="text-link">About the author <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="mt-8 flex items-start gap-3 text-xs leading-6 text-slate-400"><BookOpenText size={16} aria-hidden="true" className="mt-1 shrink-0" />Articles link to primary documentation and distinguish illustrative examples from measured project outcomes.</div>
        </Container>
      </section>
    </PageLayout>
  );
}
