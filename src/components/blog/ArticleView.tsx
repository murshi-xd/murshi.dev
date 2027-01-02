import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, BookOpenText, Clock3 } from 'lucide-react';
import { LessonCodeBlock } from '@/components/learning/LessonCodeBlock';
import page from '@/components/shared/page.module.css';
import reading from '@/components/shared/reading.module.css';
import { SourceList } from '@/components/shared/SourceList';
import type { Article, ArticleBlock } from '@/content/articles';
import styles from './blog.module.css';

/** One block of an article: text keeps to the reading width, code runs wider. */
function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case 'lead':
      return <p className={reading.lead}>{block.text}</p>;
    case 'heading':
      return (
        <h2 id={block.id} className={reading.heading}>
          {block.text}
        </h2>
      );
    case 'paragraph':
      return <p className={reading.paragraph}>{block.text}</p>;
    case 'list': {
      const items = block.items.map((item) => <li key={item}>{item}</li>);
      return block.style === 'ordered' ? (
        <ol role="list" className={reading.list}>
          {items}
        </ol>
      ) : (
        <ul role="list" className={reading.list}>
          {items}
        </ul>
      );
    }
    case 'code':
      return <LessonCodeBlock block={block} />;
    case 'callout':
      return (
        <aside className={reading.callout} data-tone={block.tone}>
          <h3>{block.title}</h3>
          <p>{block.text}</p>
        </aside>
      );
  }
}

function wordCount(text: string): number {
  return text.split(/\s+/).length;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
}

/**
 * An article, laid out for reading like a lesson: the text keeps to a comfortable width, and
 * the article's headings and details stay in view at the side.
 */
export function ArticleView({ article }: { article: Article }) {
  const isPublished = article.status === 'published';
  const headings = article.sections.filter((block) => block.type === 'heading');
  const words = article.sections.reduce((sum, block) => {
    if ('text' in block) return sum + wordCount(block.text);
    if ('items' in block) return sum + wordCount(block.items.join(' '));
    return sum;
  }, 0);

  return (
    <div className={page.page}>
      <header className={reading.opening}>
        <div className={page.inner}>
          <Link href="/blog" className={page.back}>
            <ArrowLeft size={16} aria-hidden="true" /> All articles
          </Link>
          <div className={reading.title}>
            <p className={reading.meta}>
              <span className={page.status} data-state={isPublished ? 'available' : undefined}>
                {isPublished ? 'Published article' : 'Draft for editorial review'}
              </span>
              <span>{article.category}</span>
              <span>{isPublished ? 'By' : 'Proposed author:'} Muhammed Murshid</span>
              <span className={reading.readingTime}>
                <Clock3 size={16} aria-hidden="true" /> {Math.max(1, Math.ceil(words / 220))} min
                read
              </span>
            </p>
            <h1>{article.title}</h1>
            <p className={reading.intro}>{article.description}</p>
          </div>
        </div>
      </header>

      <div className={reading.body}>
        <div className={page.inner}>
          <div className={reading.columns}>
            <article className={reading.reading}>
              <aside className={styles.answer} aria-labelledby="article-answer-label">
                <p id="article-answer-label" className={styles.answerLabel}>
                  Direct answer
                </p>
                <p className={styles.answerText}>{article.answer}</p>
              </aside>

              <div className={reading.blocks}>
                {article.sections.map((block, index) => (
                  <Block key={`${block.type}-${index}`} block={block} />
                ))}
              </div>

              {article.faqs.length > 0 ? (
                <section className={styles.faq} aria-labelledby="article-faq-title">
                  <h2 id="article-faq-title">Frequently asked questions</h2>
                  <div className={styles.questions}>
                    {article.faqs.map((faq) => (
                      <div key={faq.question} className={styles.question}>
                        <h3>{faq.question}</h3>
                        <p>{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <section className={reading.references} aria-labelledby="article-sources-title">
                <h2 id="article-sources-title">References and further reading</h2>
                <SourceList sources={article.sources} />
              </section>

              <section className={styles.onward} aria-labelledby="article-onward-title">
                <h2 id="article-onward-title">Continue learning</h2>
                <div className={styles.onwardLinks}>
                  {article.relatedLinks.map((item) => (
                    <Link key={item.href} href={item.href} className={page.moreLink}>
                      {item.label} <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
                <Link href="/about" className={page.quietLink}>
                  <BookOpenText size={16} aria-hidden="true" /> About the author
                </Link>
              </section>
            </article>

            <aside className={reading.aside}>
              <div className={reading.asideBlock}>
                <h2>On this page</h2>
                <nav aria-label="Article contents">
                  <ol role="list" className={styles.contents}>
                    {headings.map((heading) => (
                      <li key={heading.id}>
                        <a href={`#${heading.id}`}>{heading.text}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </div>
              <div className={reading.asideBlock}>
                <h2>Article details</h2>
                <p>Published: {formatDate(article.publishedAt)}</p>
                <p>Updated: {formatDate(article.updatedAt)}</p>
                <ul role="list" className={page.tags}>
                  {article.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
