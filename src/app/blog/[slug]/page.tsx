import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, BookOpenText, Clock3 } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/shared/PageHero';
import { createPageMetadata } from '@/lib/metadata';
import { loadPublicArticleBySlug, loadPublicArticles } from '@/content/cms-readers';
import type { ArticleBlock } from '@/content/articles';
import { articleStructuredData, breadcrumbStructuredData, serializeJsonLd, webPageStructuredData } from '@/lib/site';

type ArticlePageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  return (await loadPublicArticles()).map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await loadPublicArticleBySlug(slug);
  if (!article) {
    return { ...createPageMetadata({ title: 'Article not found', description: 'The requested engineering article could not be found.', path: '/blog' }), robots: { index: false, follow: false } };
  }
  return {
    ...createPageMetadata({
    title: article.title,
    description: article.description,
    path: '/blog/' + article.slug,
    openGraphType: 'article',
    image: '/blog/' + article.slug + '/opengraph-image',
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    authors: ['Muhammed Murshid'],
    tags: article.tags,
    }),
    robots: article.status === 'published' ? { index: true, follow: true } : { index: false, follow: true },
  };
}

function ArticleBlock({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case 'lead': return <p className="text-lg leading-8 text-slate-200">{block.text}</p>;
    case 'heading': return <h2 id={block.id} className="scroll-mt-24 font-heading text-2xl font-semibold tracking-tight text-white">{block.text}</h2>;
    case 'paragraph': return <p className="text-sm leading-8 text-slate-300 sm:text-base">{block.text}</p>;
    case 'list': {
      const items = block.items.map((item) => <li key={item} className="pl-1 text-sm leading-7 text-slate-300 sm:text-base">{item}</li>);
      return block.style === 'ordered' ? <ol className="list-decimal space-y-3 pl-6 marker:text-blue-300">{items}</ol> : <ul className="list-disc space-y-3 pl-6 marker:text-blue-300">{items}</ul>;
    }
    case 'code': return <figure className="overflow-hidden rounded-sm border border-white/10 bg-[#0b111a]"><figcaption className="border-b border-white/10 px-4 py-3 text-xs font-medium text-slate-400">{block.label}</figcaption><pre className="overflow-x-auto p-4 text-xs leading-6 text-slate-200 sm:p-5 sm:text-sm"><code>{block.code}</code></pre></figure>;
    case 'callout': return <aside className={block.tone === 'warning' ? 'rounded-sm border border-amber-300/20 bg-amber-300/[0.05] p-5' : 'rounded-sm border border-blue-300/20 bg-blue-300/[0.05] p-5'}><h3 className="font-semibold text-white">{block.title}</h3><p className="mt-2 text-sm leading-7 text-slate-300">{block.text}</p></aside>;
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await loadPublicArticleBySlug(slug);
  if (!article) notFound();
  const structuredData = [
    webPageStructuredData({ path: '/blog/' + article.slug, name: article.title, description: article.description }),
    ...(article.status === 'published' ? [articleStructuredData(article)] : []),
    breadcrumbStructuredData([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: article.title, path: '/blog/' + article.slug }]),
  ];
  const headings = article.sections.filter((block) => block.type === 'heading');
  const words = article.sections.reduce((sum, block) => sum + ('text' in block ? block.text.split(/\s+/).length : 'items' in block ? block.items.join(' ').split(/\s+/).length : 0), 0);

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <PageHero className="page-hero--compact" beforeTitle={<Link href="/blog" className="page-hero-backlink"><ArrowLeft size={14} aria-hidden="true" /> All articles</Link>} eyebrow={article.category} title={article.title} description={article.description}>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="font-semibold text-blue-300">{article.status === 'published' ? 'Published article' : 'Draft for editorial review'}</span>
          <span>Proposed author: Muhammed Murshid</span>
          <span className="inline-flex items-center gap-1"><Clock3 size={13} aria-hidden="true" /> {Math.max(1, Math.ceil(words / 220))} min read</span>
        </div>
      </PageHero>
      <section className="py-12 sm:py-16">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-14">
          <article className="min-w-0">
            <aside className="mb-9 rounded-sm border border-blue-300/20 bg-blue-300/[0.05] p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">Direct answer</p>
              <p className="mt-3 text-base leading-8 text-slate-100">{article.answer}</p>
            </aside>
            <div className="space-y-7">{article.sections.map((block, index) => <ArticleBlock key={block.type + '-' + index} block={block} />)}</div>
            {article.faqs.length > 0 ? <section className="mt-12 border-t border-white/10 pt-8" aria-labelledby="article-faq-title">
              <h2 id="article-faq-title" className="font-heading text-2xl font-semibold text-white">Frequently asked questions</h2>
              <div className="mt-6 space-y-6">{article.faqs.map((faq) => <div key={faq.question}><h3 className="font-semibold text-white">{faq.question}</h3><p className="mt-2 text-sm leading-7 text-slate-400">{faq.answer}</p></div>)}</div>
            </section> : null}
            <section className="mt-12 border-t border-white/10 pt-8" aria-labelledby="article-sources-title">
              <h2 id="article-sources-title" className="font-heading text-xl font-semibold text-white">References and further reading</h2>
              <ul className="mt-5 space-y-4">{article.sources.map((source) => <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">{source.title} <ArrowUpRight size={14} aria-hidden="true" /></a>
                <p className="text-xs text-slate-500">{source.publisher}</p>
              </li>)}</ul>
            </section>
            <section className="mt-10 border-t border-white/10 pt-8">
              <h2 className="font-heading text-xl font-semibold text-white">Continue learning</h2>
              <div className="mt-4 flex flex-wrap gap-3">{article.relatedLinks.map((item) => <Link key={item.href} href={item.href} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">{item.label} <ArrowUpRight size={14} aria-hidden="true" /></Link>)}</div>
              <Link href="/author/muhammed-murshid" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-slate-400 hover:text-white"><BookOpenText size={15} aria-hidden="true" /> About the author</Link>
            </section>
          </article>
          <aside className="lesson-sidebar self-start space-y-5">
            <Card className="h-fit border-white/10 p-5">
              <h2 className="font-heading text-base font-semibold text-white">On this page</h2>
              <nav aria-label="Article contents"><ol className="mt-4 space-y-3">{headings.map((heading) => heading.type === 'heading' ? <li key={heading.id}><a href={'#' + heading.id} className="text-xs leading-5 text-slate-400 hover:text-blue-300">{heading.text}</a></li> : null)}</ol></nav>
            </Card>
            <Card className="h-fit border-white/10 p-5">
              <h2 className="font-heading text-base font-semibold text-white">Article details</h2>
              <p className="mt-3 text-xs leading-6 text-slate-400">Published: {new Date(article.publishedAt).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })}</p>
              <p className="mt-2 text-xs leading-6 text-slate-400">Updated: {new Date(article.updatedAt).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })}</p>
              <ul className="mt-4 flex flex-wrap gap-2">{article.tags.map((tag) => <li key={tag} className="page-tag">{tag}</li>)}</ul>
            </Card>
          </aside>
        </Container>
      </section>
    </PageLayout>
  );
}
