import 'server-only';
import { z } from 'zod';
import { getPublicCmsEntries, type CmsEntry } from '@/lib/cms';
import { articleSchema, getArticlesForReview, type Article } from '@/content/articles';
import { courseSchema, getCourses, type Course } from '@/content/courses';
import { lessonSchema, getLessons, type Lesson } from '@/content/lessons';
import { learningPathSchema, learningPaths, type LearningPath } from '@/content/learning-paths';
import { projectSchema, getProjects, type Project } from '@/content/projects';
import { profileSchema, profile, type Profile } from '@/content/profile';

type JsonObject = Record<string, unknown>;
const body = (entry: CmsEntry): JsonObject => entry.content;

export async function loadPublicArticles(): Promise<Article[]> {
  const entries = await getPublicCmsEntries('article');
  if (entries === null) return getArticlesForReview();

  return entries.map((entry) => {
    const content = body(entry);
    return articleSchema.parse({
      slug: entry.slug,
      title: entry.title,
      description: entry.description ?? entry.summary,
      answer: content.answer,
      category: content.category,
      tags: entry.tags,
      publishedAt: entry.published_at ?? entry.created_at,
      updatedAt: entry.updated_at,
      status: 'published',
      sections: content.sections,
      faqs: content.faqs,
      sources: content.sources,
      relatedLinks: content.relatedLinks,
    });
  });
}

export async function loadPublicArticleBySlug(slug: string): Promise<Article | undefined> {
  return (await loadPublicArticles()).find((article) => article.slug === slug);
}

export async function loadPublicCourses(): Promise<Course[]> {
  const entries = await getPublicCmsEntries('course');
  if (entries === null) return getCourses();

  return entries.map((entry) => {
    const content = body(entry);
    return courseSchema.parse({
      slug: entry.slug,
      title: entry.title,
      description: entry.description ?? entry.summary,
      level: content.level,
      status: entry.status === 'published' ? 'published' : 'in-development',
      ...(entry.published_at ? { publishedAt: entry.published_at } : {}),
      updatedAt: entry.updated_at,
      outcomes: content.outcomes,
      modules: content.modules,
    });
  });
}

export async function loadPublicCourseBySlug(slug: string): Promise<Course | undefined> {
  return (await loadPublicCourses()).find((course) => course.slug === slug);
}

export async function loadPublicLessons(): Promise<Lesson[]> {
  const entries = await getPublicCmsEntries('lesson');
  if (entries === null) return getLessons();

  return entries.map((entry) => {
    const content = body(entry);
    return lessonSchema.parse({
      courseSlug: content.courseSlug,
      moduleSlug: content.moduleSlug,
      slug: entry.slug,
      title: entry.title,
      summary: entry.summary ?? entry.description,
      status: 'published',
      ...(content.publishedAt ? { publishedAt: content.publishedAt } : {}),
      updatedAt: entry.updated_at,
      durationMinutes: content.durationMinutes,
      outcomes: content.outcomes,
      blocks: content.blocks,
      sources: content.sources,
    });
  });
}

export async function loadPublicLessonBySlug(
  courseSlug: string,
  lessonSlug: string,
): Promise<Lesson | undefined> {
  return (await loadPublicLessons()).find(
    (lesson) => lesson.courseSlug === courseSlug && lesson.slug === lessonSlug,
  );
}

export async function loadPublicLessonsForCourse(courseSlug: string): Promise<Lesson[]> {
  return (await loadPublicLessons()).filter((lesson) => lesson.courseSlug === courseSlug);
}

export async function loadPublicLearningPaths(): Promise<LearningPath[]> {
  const entries = await getPublicCmsEntries('learning_path');
  if (entries === null) return learningPaths;

  return entries.map((entry) => {
    const content = body(entry);
    return learningPathSchema.parse({
      slug: entry.slug,
      icon: content.icon,
      title: entry.title,
      level: content.level,
      description: entry.description ?? entry.summary,
      audience: content.audience,
      outcomes: content.outcomes,
      topics: content.topics,
      courseSlugs: content.courseSlugs,
    });
  });
}

export async function loadPublicProjects(): Promise<Project[]> {
  const entries = await getPublicCmsEntries('project');
  if (entries === null) return getProjects();

  return entries.map((entry) => {
    const content = body(entry);
    return projectSchema.parse({
      slug: entry.slug,
      title: entry.title,
      summary: entry.summary ?? entry.description,
      tags: entry.tags,
      ...(typeof content.context === 'string' ? { context: content.context } : {}),
      ...(typeof content.repositoryUrl === 'string' ? { repositoryUrl: content.repositoryUrl } : {}),
      ...(content.caseStudy ? { caseStudy: content.caseStudy } : {}),
    });
  });
}

export async function loadPublicProjectBySlug(slug: string): Promise<Project | undefined> {
  return (await loadPublicProjects()).find((project) => project.slug === slug);
}

export async function loadPublicCaseStudyProjects(): Promise<Project[]> {
  return (await loadPublicProjects()).filter((project) => Boolean(project.caseStudy));
}

export async function loadPublicProfile(): Promise<Profile> {
  const entries = await getPublicCmsEntries('profile');
  if (entries === null) return profile;
  const entry = entries.find((item) => item.slug === 'muhammed-murshid');
  return entry ? profileSchema.parse(entry.content) : profile;
}

const resourceSchema = z.object({
  slug: z.string(),
  title: z.string().min(1),
  summary: z.string().min(1),
  category: z.string().min(1),
  detail: z.string().min(1),
  url: z.string().url(),
  icon: z.enum(['BrainCircuit', 'Code2', 'Database', 'Cloud', 'ShieldCheck']),
});
export type CmsResource = z.infer<typeof resourceSchema>;

export async function loadPublicResources(): Promise<CmsResource[] | null> {
  const entries = await getPublicCmsEntries('resource');
  if (entries === null) return null;
  return entries.map((entry) => {
    const content = body(entry);
    return resourceSchema.parse({
      slug: entry.slug,
      title: entry.title,
      summary: entry.summary ?? entry.description,
      category: content.category,
      detail: content.detail,
      url: content.url,
      icon: content.icon,
    });
  });
}
