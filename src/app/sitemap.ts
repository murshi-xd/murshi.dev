import type { MetadataRoute } from 'next';
import { loadPublicCourses, loadPublicLessonRefs, loadPublicCaseStudyProjects, loadPublicArticles } from '@/content/cms-readers';
import { SITE_URL } from '@/lib/site';

const publicRoutes = ['/', '/learn', '/projects', '/resources', '/about', '/cookies'] as const;

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allCourses, lessons, caseStudyProjects, articles] = await Promise.all([
    loadPublicCourses(),
    loadPublicLessonRefs(),
    loadPublicCaseStudyProjects(),
    loadPublicArticles(),
  ]);
  const publishedCourses = allCourses.filter((course) => course.status === 'published');
  const publishedArticles = articles.filter((article) => article.status === 'published');
  // The blog is listed once it has an article to read.
  const routes = [...publicRoutes, ...(publishedArticles.length > 0 ? ['/blog'] : [])].map((route) => ({ url: new URL(route, SITE_URL).toString() }));
  const caseStudies = caseStudyProjects.map((project) => ({ url: new URL('/projects/' + project.slug, SITE_URL).toString(), ...(project.updatedAt ? { lastModified: new Date(project.updatedAt) } : {}) }));
  const articleRoutes = publishedArticles.map((article) => ({ url: new URL('/blog/' + article.slug, SITE_URL).toString(), lastModified: new Date(article.updatedAt) }));
  const courses = publishedCourses.map((course) => ({ url: new URL('/courses/' + course.slug, SITE_URL).toString(), ...(course.updatedAt ? { lastModified: new Date(course.updatedAt) } : {}) }));
  const lessonRoutes = lessons.map((lesson) => ({ url: new URL('/courses/' + lesson.courseSlug + '/lessons/' + lesson.slug, SITE_URL).toString(), lastModified: new Date(lesson.updatedAt) }));
  return [...routes, ...caseStudies, ...articleRoutes, ...courses, ...lessonRoutes];
}
