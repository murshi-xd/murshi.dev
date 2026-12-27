import type { MetadataRoute } from 'next';
import { getCourses } from '@/content/courses';
import { getLessons } from '@/content/lessons';
import { getCaseStudyProjects } from '@/content/projects';
import { getPublishedArticles } from '@/content/articles';
import { SITE_URL } from '@/lib/site';

const publicRoutes = ['/', '/learn', '/blog', '/projects', '/resources', '/contact', '/author/muhammed-murshid', '/cookies'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const publishedCourseSlugs = new Set(getCourses().filter((course) => course.status === 'published').map((course) => course.slug));
  const routes = publicRoutes.map((route) => ({ url: new URL(route, SITE_URL).toString() }));
  const caseStudies = getCaseStudyProjects().map((project) => ({ url: new URL('/projects/' + project.slug, SITE_URL).toString() }));
  const articles = getPublishedArticles().map((article) => ({ url: new URL('/blog/' + article.slug, SITE_URL).toString(), lastModified: new Date(article.updatedAt) }));
  const courses = getCourses().filter((course) => course.status === 'published').map((course) => ({ url: new URL('/courses/' + course.slug, SITE_URL).toString(), ...(course.updatedAt ? { lastModified: new Date(course.updatedAt) } : {}) }));
  const lessons = getLessons().filter((lesson) => lesson.status === 'published' && publishedCourseSlugs.has(lesson.courseSlug)).map((lesson) => ({ url: new URL('/courses/' + lesson.courseSlug + '/lessons/' + lesson.slug, SITE_URL).toString(), ...(lesson.updatedAt ? { lastModified: new Date(lesson.updatedAt) } : {}) }));
  return [...routes, ...caseStudies, ...articles, ...courses, ...lessons];
}
