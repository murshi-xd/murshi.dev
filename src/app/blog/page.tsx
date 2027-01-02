import type { Metadata } from 'next';
import { ArticleList } from '@/components/blog/ArticleList';
import styles from '@/components/blog/blog.module.css';
import { PageLayout } from '@/components/layout/PageLayout';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import { loadPublicArticles } from '@/content/cms-readers';
import { createPageMetadata } from '@/lib/metadata';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';

const pageMetadata = createPageMetadata({
  title: 'Engineering Blog',
  description:
    'Practical articles by Muhammed Murshid on applied AI, RAG architecture, agent workflows, software engineering and production systems.',
  path: '/blog',
});

/** Out of search until there is an article to read. */
export async function generateMetadata(): Promise<Metadata> {
  const articles = await loadPublicArticles();
  return articles.some((article) => article.status === 'published')
    ? pageMetadata
    : { ...pageMetadata, robots: { index: false, follow: true } };
}

export default async function BlogPage() {
  const articles = await loadPublicArticles();
  const hasDrafts = articles.some((article) => article.status !== 'published');

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            webPageStructuredData({
              path: '/blog',
              name: 'Engineering Blog',
              description:
                'Practical articles by Muhammed Murshid on applied AI, software architecture, engineering workflows and production systems.',
            }),
          ),
        }}
      />
      <div className={page.page}>
        <div className={styles.blogIntro}>
          <div className={page.inner}>
            <SectionHead
              heading="h1"
              title="AI and software engineering, explained clearly."
              motif={0}
            >
              {hasDrafts
                ? 'Article drafts prepared for editorial review. They will remain out of search indexing until reviewed and approved for publication.'
                : 'Practical articles by Muhammed Murshid on applied AI, software architecture, engineering workflows and production systems.'}
            </SectionHead>
          </div>
        </div>

        <div className={styles.latest}>
          <div className={page.inner}>
            <ArticleList articles={articles} />
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
