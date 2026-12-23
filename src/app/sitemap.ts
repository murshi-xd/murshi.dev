import type { MetadataRoute } from 'next';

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

  return publicRoutes.map((route) => ({
    url: new URL(route, siteUrl).toString(),
    lastModified,
    changeFrequency: route === '/' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1 : route === '/learn' || route === '/courses' ? 0.8 : 0.6,
  }));
}
