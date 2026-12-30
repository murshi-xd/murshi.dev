import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getArticlesForReview, getPublishedArticles } from '@/content/articles';
import { getCourses } from '@/content/courses';
import { getLessons } from '@/content/lessons';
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

  it('keeps the new course in development until all lesson content is approved', () => {
    const course = getCourses().find((item) => item.slug === 'production-ready-llm-systems');
    expect(course?.status).toBe('in-development');
    const courseLessons = getLessons().filter((lesson) => lesson.courseSlug === 'production-ready-llm-systems');
    expect(courseLessons).toHaveLength(2);
    expect(courseLessons.every((lesson) => lesson.status === 'draft')).toBe(true);
    for (const publishedCourse of getCourses().filter((item) => item.status === 'published')) {
      const lessons = getLessons().filter((lesson) => lesson.courseSlug === publishedCourse.slug);
      expect(lessons.length).toBeGreaterThan(0);
      expect(lessons.every((lesson) => lesson.status === 'published')).toBe(true);
    }
  });

  it('excludes article, course and lesson drafts from the sitemap', async () => {
    const urls = new Set((await sitemap()).map((entry) => entry.url));
    for (const article of getArticlesForReview()) {
      expect(urls.has('https://murshi.dev/blog/' + article.slug)).toBe(false);
    }
    expect(urls.has('https://murshi.dev/courses/production-ready-llm-systems')).toBe(false);
    expect(urls.has('https://murshi.dev/courses/production-ready-llm-systems/lessons/designing-reliable-llm-request-pipelines')).toBe(false);
    expect(urls.has('https://murshi.dev/author/muhammed-murshid')).toBe(true);
    expect(urls.has('https://murshi.dev/courses/ai-engineering-foundations')).toBe(false);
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
    expect(schema.mainEntityOfPage).toEqual({ '@type': 'WebPage', '@id': 'https://murshi.dev/blog/' + article.slug });
    const breadcrumbs = breadcrumbStructuredData([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }]);
    expect(breadcrumbs.itemListElement).toHaveLength(2);
  });

  it('escapes less-than characters before embedding JSON-LD', () => {
    const output = serializeJsonLd({ value: '</script><script>alert(1)</script>' });
    expect(output).not.toContain('</script>');
    expect(output).toContain('\\u003c');
  });
});
