import type { MetadataRoute } from 'next';
import { getLessons } from '@/content/lessons';

const siteUrl = 'https://murshi.dev';
const publicRoutes = [
  '/',
  '/learn',
  '/courses',
  '/notes',
  '/projects',
  '/resources',
  '/about',
  '/contact',
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const publishedLessons = getLessons()
    .filter((lesson) => lesson.status === 'published')
    .map((lesson) => ({
      url: new URL(
        `/courses/${lesson.courseSlug}/lessons/${lesson.slug}`,
        siteUrl,
      ).toString(),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

  return [
    ...publicRoutes.map((route) => ({
      url: new URL(route, siteUrl).toString(),
      lastModified,
      changeFrequency: route === '/' ? 'weekly' as const : 'monthly' as const,
      priority: route === '/' ? 1 : route === '/learn' || route === '/courses' ? 0.8 : 0.6,
    })),
    ...publishedLessons,
  ];
}
