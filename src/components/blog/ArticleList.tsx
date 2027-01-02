import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/shared/Reveal';
import page from '@/components/shared/page.module.css';
import type { Article } from '@/content/articles';
import styles from './blog.module.css';

/** The Blog page's articles, one row each, or a note when none has been published yet. */
export function ArticleList({ articles }: { articles: Article[] }) {
  if (articles.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Articles are coming soon.</h2>
        <div className={styles.emptyLinks}>
          <Link href="/learn" className={page.moreLink}>
            Explore learning paths <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/projects" className={page.moreLink}>
            View project case studies <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ul role="list">
      {articles.map((article) => {
        const isPublished = article.status === 'published';
        const titleId = `article-${article.slug}`;

        return (
          <li key={article.slug}>
            <Reveal className={styles.article}>
              <div>
                <p className={styles.articleContext} data-state={isPublished ? undefined : 'draft'}>
                  {isPublished ? article.category : `Draft for review · ${article.category}`}
                </p>
                <h2 id={titleId}>{article.title}</h2>
                <p className={styles.articleAbout}>{article.description}</p>
                <ul role="list" className={page.tags}>
                  {article.tags.slice(0, 3).map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className={styles.articleBy}>
                  {isPublished
                    ? 'Published by Muhammed Murshid'
                    : 'Prepared for editorial review · Proposed author: Muhammed Murshid'}
                </p>
                {/* Named "Read article", and described by the title it opens. */}
                <Link
                  href={`/blog/${article.slug}`}
                  aria-describedby={titleId}
                  className={`${page.moreLink} ${styles.readLink}`}
                >
                  Read article <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
