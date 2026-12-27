import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getPublishedArticles } from '@/content/articles';
import { getCourses } from '@/content/courses';
import { getLessons } from '@/content/lessons';
import { articleStructuredData, breadcrumbStructuredData, serializeJsonLd } from '@/lib/site';

describe('SEO and public content contracts', () => {
  it('publishes complete articles with an author, references and update dates', () => {
    const published = getPublishedArticles();
    expect(published.length).toBeGreaterThanOrEqual(3);
    for (const article of published) {
      expect(article.title.length).toBeGreaterThan(10);
      expect(article.description.length).toBeGreaterThan(40);
      expect(article.answer.length).toBeGreaterThan(40);
      expect(article.sections.length).toBeGreaterThanOrEqual(3);
      expect(article.sources.length).toBeGreaterThan(0);
      expect(article.publishedAt).toBeTruthy();
      expect(article.updatedAt).toBeTruthy();
    }
  });

  it('only publishes courses whose lessons are all published', () => {
    const publishedCourses = getCourses().filter((course) => course.status === 'published');
    expect(publishedCourses.length).toBeGreaterThan(0);
    for (const course of publishedCourses) {
      const courseLessons = getLessons().filter((lesson) => lesson.courseSlug === course.slug);
      expect(courseLessons.length).toBeGreaterThan(0);
      expect(courseLessons.every((lesson) => lesson.status === 'published')).toBe(true);
    }
  });

  it('includes published content and excludes draft courses in the sitemap', () => {
    const urls = new Set(sitemap().map((entry) => entry.url));
    for (const article of getPublishedArticles()) {
      expect(urls.has('https://murshi.dev/blog/' + article.slug)).toBe(true);
    }
    for (const course of getCourses().filter((item) => item.status === 'published')) {
      expect(urls.has('https://murshi.dev/courses/' + course.slug)).toBe(true);
    }
    for (const lesson of getLessons().filter((item) => item.status === 'published')) {
      expect(urls.has('https://murshi.dev/courses/' + lesson.courseSlug + '/lessons/' + lesson.slug)).toBe(true);
    }
    expect(urls.has('https://murshi.dev/author/muhammed-murshid')).toBe(true);
    expect(urls.has('https://murshi.dev/courses/ai-engineering-foundations')).toBe(false);
  });

  it('uses explicit content dates instead of a changing timestamp for unchanged routes', () => {
    const entries = sitemap();
    const article = entries.find((entry) => entry.url.endsWith('/blog/reliable-llm-application-architecture'));
    const home = entries.find((entry) => entry.url === 'https://murshi.dev/');
    expect(article?.lastModified).toEqual(new Date('2026-12-27T00:00:00.000Z'));
    expect(home?.lastModified).toBeUndefined();
  });

  it('builds attributable article and breadcrumb structured data', () => {
    const article = getPublishedArticles()[0];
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
