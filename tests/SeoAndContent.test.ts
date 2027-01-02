import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getArticlesForReview, getPublishedArticles } from '@/content/articles';
import { getCourses } from '@/content/courses';
import { loadPublicLessonRefs } from '@/content/cms-readers';
import { articleStructuredData, breadcrumbStructuredData, serializeJsonLd } from '@/lib/site';

describe('SEO and public content contracts', () => {
  it('keeps article drafts complete and excluded from publication until review', () => {
    const drafts = getArticlesForReview();
    expect(drafts.length).toBeGreaterThanOrEqual(3);
    expect(drafts.every((article) => article.status === 'draft')).toBe(true);
    expect(getPublishedArticles()).toHaveLength(0);
    for (const article of drafts) {
      expect(article.title.length).toBeGreaterThan(10);
      expect(article.description.length).toBeGreaterThan(40);
      expect(article.answer.length).toBeGreaterThan(40);
      expect(article.sections.length).toBeGreaterThanOrEqual(3);
      expect(article.sources.length).toBeGreaterThan(0);
      expect(article.publishedAt).toBeTruthy();
      expect(article.updatedAt).toBeTruthy();
    }
  });

  it('keeps all four source-mapped courses in development until lesson bodies are reviewed', () => {
    const courses = getCourses();

    expect(courses).toHaveLength(4);
    expect(courses.every((course) => course.status === 'in-development')).toBe(true);
    expect(courses.map((course) => course.slug)).toEqual([
      'ai-assisted-software-engineering',
      'ai-engineering',
      'system-design-architecture',
      'cloud-production-engineering',
    ]);
    expect(courses.flatMap((course) => course.phases).length).toBe(44);
    expect(courses.flatMap((course) => course.modules)).toHaveLength(0);
  });

  it('does not expose lesson fixtures as public lessons before a curriculum chapter is published', async () => {
    expect(await loadPublicLessonRefs()).toEqual([]);
  });

  it('excludes in-development courses, archived lessons and article drafts from the sitemap', async () => {
    const urls = new Set((await sitemap()).map((entry) => entry.url));
    for (const article of getArticlesForReview()) {
      expect(urls.has('https://murshi.dev/blog/' + article.slug)).toBe(false);
    }
    for (const slug of [
      'ai-engineering-foundations',
      'production-ready-llm-systems',
      'ai-assisted-software-engineering',
      'ai-engineering',
      'system-design-architecture',
      'cloud-production-engineering',
    ]) {
      expect(urls.has('https://murshi.dev/courses/' + slug)).toBe(false);
    }
    expect(urls.has('https://murshi.dev/courses/ai-engineering-foundations/lessons/llm-application-landscape')).toBe(false);
    expect(urls.has('https://murshi.dev/courses/production-ready-llm-systems/lessons/designing-reliable-llm-request-pipelines')).toBe(false);
    expect(urls.has('https://murshi.dev/about')).toBe(true);
    expect(urls.has('https://murshi.dev/author/muhammed-murshid')).toBe(false);
  });

  it('does not assign modification dates to unchanged static routes', async () => {
    const entries = await sitemap();
    const home = entries.find((entry) => entry.url === 'https://murshi.dev/');
    expect(home?.lastModified).toBeUndefined();
  });

  it('builds attributable article and breadcrumb structured data', () => {
    const article = getArticlesForReview()[0];
    const schema = articleStructuredData(article);
    expect(schema['@type']).toBe('BlogPosting');
    expect(schema.author).toEqual({ '@id': 'https://murshi.dev/#person' });
    expect(schema.mainEntityOfPage).toEqual({ '@type': 'WebPage', '@id': 'https://murshi.dev/blog/' + article.slug + '#webpage' });
    const breadcrumbs = breadcrumbStructuredData([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }]);
    expect(breadcrumbs.itemListElement).toHaveLength(2);
  });

  it('escapes less-than characters before embedding JSON-LD', () => {
    const output = serializeJsonLd({ value: '</script><script>alert(1)</script>' });
    expect(output).not.toContain('</script>');
    expect(output).toContain('\\u003c');
  });
});
