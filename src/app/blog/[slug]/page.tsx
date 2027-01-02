import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleView } from '@/components/blog/ArticleView';
import { PageLayout } from '@/components/layout/PageLayout';
import { loadPublicArticleBySlug, loadPublicArticles } from '@/content/cms-readers';
import { createPageMetadata } from '@/lib/metadata';
import {
  articleStructuredData,
  breadcrumbStructuredData,
  serializeJsonLd,
  webPageStructuredData,
} from '@/lib/site';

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
    return {
      ...createPageMetadata({
        title: 'Article not found',
        description: 'The requested engineering article could not be found.',
        path: '/blog',
      }),
      robots: { index: false, follow: false },
    };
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
    robots:
      article.status === 'published'
        ? { index: true, follow: true }
        : { index: false, follow: true },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await loadPublicArticleBySlug(slug);
  if (!article) notFound();

  const isPublished = article.status === 'published';
  const structuredData = [
    webPageStructuredData({
      path: '/blog/' + article.slug,
      name: article.title,
      description: article.description,
    }),
    ...(isPublished ? [articleStructuredData(article)] : []),
    breadcrumbStructuredData([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: article.title, path: '/blog/' + article.slug },
    ]),
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <ArticleView article={article} />
    </PageLayout>
  );
}
