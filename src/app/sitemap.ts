import type { MetadataRoute } from 'next';
import { loadPublicCourses, loadPublicLessons, loadPublicCaseStudyProjects, loadPublicArticles } from '@/content/cms-readers';
import { SITE_URL } from '@/lib/site';

const publicRoutes = ['/', '/learn', '/blog', '/projects', '/resources', '/contact', '/author/muhammed-murshid', '/cookies'] as const;

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allCourses, lessons, caseStudyProjects, articles] = await Promise.all([
    loadPublicCourses(),
    loadPublicLessons(),
    loadPublicCaseStudyProjects(),
    loadPublicArticles(),
  ]);
  const publishedCourses = allCourses.filter((course) => course.status === 'published');
  const publishedCourseSlugs = new Set(publishedCourses.map((course) => course.slug));
  const routes = publicRoutes.map((route) => ({ url: new URL(route, SITE_URL).toString() }));
  const caseStudies = caseStudyProjects.map((project) => ({ url: new URL('/projects/' + project.slug, SITE_URL).toString() }));
  const articleRoutes = articles.filter((article) => article.status === 'published').map((article) => ({ url: new URL('/blog/' + article.slug, SITE_URL).toString(), lastModified: new Date(article.updatedAt) }));
  const courses = publishedCourses.map((course) => ({ url: new URL('/courses/' + course.slug, SITE_URL).toString(), ...(course.updatedAt ? { lastModified: new Date(course.updatedAt) } : {}) }));
  const lessonRoutes = lessons.filter((lesson) => lesson.status === 'published' && publishedCourseSlugs.has(lesson.courseSlug)).map((lesson) => ({ url: new URL('/courses/' + lesson.courseSlug + '/lessons/' + lesson.slug, SITE_URL).toString(), ...(lesson.updatedAt ? { lastModified: new Date(lesson.updatedAt) } : {}) }));
  return [...routes, ...caseStudies, ...articleRoutes, ...courses, ...lessonRoutes];
}
