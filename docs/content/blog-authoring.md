# Blog authoring

## Purpose
The Blog is the editorial home for engineering notes: architecture breakdowns, build notes, experiments and evaluation, and production engineering lessons.

The landing page describes the editorial focus. It does not fabricate example posts, article dates or publication counts. Until the first reviewed article is ready, the page states clearly that no articles are published yet.

## Article standards
Every article should:
1. Explain the problem, audience and context.
2. Separate facts, personal experience, assumptions and opinions.
3. Explain the engineering reasoning and trade-offs.
4. Include code, diagrams or screenshots only where they clarify the point.
5. Use accurate sources and link to primary documentation.
6. Include failure modes, security, privacy and operational concerns where relevant.
7. Avoid unsupported performance, user, business or customer-impact claims.
8. Avoid exposing employer, patient, customer or other private information.

## Publication workflow
- Draft and review the article content before adding it to the public article collection.
- Add publication date and reading time only after the article is complete.
- Publish a stable slug and unique page metadata.
- Add a table of contents for longer articles.
- Ensure code examples are readable and language-labelled.
- Verify external links and citations.
- Only published articles belong in the public blog index and sitemap.

## How an article goes live
1. Write it in `src/content/articles.ts` with the status `draft`. The code never publishes an article by itself.
2. Run `node scripts/create-article-sql.mjs <slug>` and read the SQL it prints.
3. Run that SQL on the development database, and read the article on the local site.
4. After the owner approves it, run the same SQL on the production database.

Within about a minute the article appears on the blog, in the sitemap, and in `llms.txt` and `llms-full.txt`, with its own title, description, preview image and structured data. Running the SQL again updates the words and keeps the first publication date.
