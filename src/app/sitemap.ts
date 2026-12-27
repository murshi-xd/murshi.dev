import type { MetadataRoute } from 'next';
import { getCourses } from '@/content/courses';
import { getLessons } from '@/content/lessons';
import { getCaseStudyProjects } from '@/content/projects';

const siteUrl = 'https://murshi.dev';
const publicRoutes = ['/', '/learn', '/blog', '/projects', '/resources', '/contact'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const publishedCourseSlugs = new Set(
    getCourses()
      .filter((course) => course.status === 'published')
      .map((course) => course.slug),
  );
  const publishedCourses = getCourses()
    .filter((course) => course.status === 'published')
    .map((course) => ({
      url: new URL('/courses/' + course.slug, siteUrl).toString(),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));
  const publishedLessons = getLessons()
    .filter((lesson) => lesson.status === 'published' && publishedCourseSlugs.has(lesson.courseSlug))
    .map((lesson) => ({
      url: new URL(
        '/courses/' + lesson.courseSlug + '/lessons/' + lesson.slug,
        siteUrl,
      ).toString(),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));
  const caseStudies = getCaseStudyProjects().map((project) => ({
    url: new URL('/projects/' + project.slug, siteUrl).toString(),
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.65,
  }));

  return [
    ...publicRoutes.map((route) => ({
      url: new URL(route, siteUrl).toString(),
      lastModified,
      changeFrequency: route === '/' ? 'weekly' as const : 'monthly' as const,
      priority: route === '/' ? 1 : route === '/learn' ? 0.8 : 0.6,
    })),
    ...caseStudies,
    ...publishedCourses,
    ...publishedLessons,
  ];
}
