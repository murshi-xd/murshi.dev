/**
 * Prints the SQL that publishes one article from src/content/articles.ts. It changes nothing
 * itself: read the SQL, then run it in the SQL editor of the database you mean to change.
 *
 *   node scripts/create-article-sql.mjs <slug> | pbcopy
 *
 * Running the SQL again updates the article and keeps its first publication date.
 */
import { articles } from '../src/content/articles.ts';

const slug = process.argv[2];
const article = articles.find((candidate) => candidate.slug === slug);

if (!article) {
  console.error(
    `Name one of these articles: ${articles.map((candidate) => candidate.slug).join(', ')}`,
  );
  process.exit(1);
}

const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;
const { title, description, tags, answer, category, sections, faqs, sources, relatedLinks } =
  article;
const content = { answer, category, sections, faqs, sources, relatedLinks };

console.log(`begin;

insert into public.content_entries
  (content_type, slug, title, summary, description, status, content, tags, sort_order, published_at)
values
  ('article', ${quote(slug)}, ${quote(title)}, ${quote(description)}, ${quote(description)}, 'published',
   ${quote(JSON.stringify(content))}::jsonb, array[${tags.map(quote).join(', ')}]::text[], 0, now())
on conflict (content_type, slug) where parent_id is null do update set
  title = excluded.title,
  summary = excluded.summary,
  description = excluded.description,
  status = excluded.status,
  content = excluded.content,
  tags = excluded.tags,
  published_at = coalesce(content_entries.published_at, excluded.published_at),
  updated_at = now();

commit;`);
