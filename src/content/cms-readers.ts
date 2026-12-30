import 'server-only';
import { z } from 'zod';
import { getPublicCmsEntries, type CmsEntry } from '@/lib/cms';
import { articleSchema, getArticlesForReview, type Article } from '@/content/articles';
import { courseSchema, getCourses, type Course } from '@/content/courses';
import { lessonSchema, type Lesson } from '@/content/lessons';
import { learningPathSchema, learningPaths, type LearningPath } from '@/content/learning-paths';
import { projectSchema, getProjects, type Project } from '@/content/projects';
import { profileSchema, profile, type Profile } from '@/content/profile';

type JsonObject = Record<string, unknown>;
const body = (entry: CmsEntry): JsonObject => entry.content;

const curriculumStatusSchema = z.enum(['not_started', 'draft', 'review', 'published', 'archived']);

const curriculumMetadataSchema = z.record(z.string(), z.unknown()).default({});

function editorialTitle(title: string, metadata: Record<string, unknown>) {
  const displayTitle = metadata.display_title;
  return typeof displayTitle === 'string' && displayTitle.trim() ? displayTitle : title;
}

function editorialSummary(summary: string, metadata: Record<string, unknown>) {
  const displaySummary = metadata.display_summary;
  return typeof displaySummary === 'string' && displaySummary.trim() ? displaySummary : summary;
}

const curriculumChapterRowSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().default(''),
  status: curriculumStatusSchema,
  sequence_order: z.number().int(),
  source_label: z.string().nullable().optional(),
  metadata: curriculumMetadataSchema,
});

const curriculumModuleRowSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().default(''),
  status: curriculumStatusSchema,
  sequence_order: z.number().int(),
  source_label: z.string().nullable().optional(),
  metadata: curriculumMetadataSchema,
  curriculum_chapters: z.array(curriculumChapterRowSchema).default([]),
});

const curriculumPhaseRowSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().default(''),
  status: curriculumStatusSchema,
  sequence_order: z.number().int(),
  source_label: z.string().nullable().optional(),
  metadata: curriculumMetadataSchema,
  curriculum_modules: z.array(curriculumModuleRowSchema).default([]),
});

const curriculumSupportingItemRowSchema = z.object({
  id: z.string().uuid(),
  phase_id: z.string().uuid().nullable(),
  module_id: z.string().uuid().nullable(),
  chapter_id: z.string().uuid().nullable(),
  item_kind: z.enum([
    'phase', 'module', 'chapter', 'topic', 'project', 'exercise', 'interview_question',
    'completion_criterion', 'reference', 'appendix', 'section', 'checklist_item',
    'capstone', 'tool_reference', 'role', 'specialisation', 'methodology', 'assessment', 'other',
  ]),
  title: z.string(),
  exact_text: z.string(),
  sequence_order: z.number().int(),
});

const curriculumCourseRowSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  level: z.string(),
  status: z.enum(['in_development', 'published', 'archived']),
  updated_at: z.string(),
  sort_order: z.number().int(),
  metadata: curriculumMetadataSchema,
  curriculum_phases: z.array(curriculumPhaseRowSchema).default([]),
  curriculum_supporting_items: z.array(curriculumSupportingItemRowSchema).default([]),
});

async function fetchPublicCurriculumCourses() {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!projectUrl && !publishableKey) return null;
  if (!projectUrl || !publishableKey) {
    throw new Error('Supabase curriculum configuration is incomplete.');
  }

  const endpoint = new URL('/rest/v1/curriculum_courses', projectUrl);
  endpoint.searchParams.set(
    'select',
    'id,slug,title,summary,level,status,updated_at,sort_order,metadata,curriculum_phases(id,slug,title,summary,status,sequence_order,source_label,metadata,curriculum_modules(id,slug,title,summary,status,sequence_order,source_label,metadata,curriculum_chapters(id,slug,title,summary,status,sequence_order,source_label,metadata))),curriculum_supporting_items(id,phase_id,module_id,chapter_id,item_kind,title,exact_text,sequence_order)',
  );
  endpoint.searchParams.set('status', 'in.(in_development,published)');
  endpoint.searchParams.set('order', 'sort_order.asc');
  endpoint.searchParams.set('curriculum_phases.order', 'sequence_order.asc');
  endpoint.searchParams.set('curriculum_phases.curriculum_modules.order', 'sequence_order.asc');
  endpoint.searchParams.set('curriculum_phases.curriculum_modules.curriculum_chapters.order', 'sequence_order.asc');

  const response = await fetch(endpoint, {
    headers: { apikey: publishableKey, Accept: 'application/json' },
    next: { revalidate: 60, tags: ['curriculum-content', 'curriculum-courses'] },
  });
  if (!response.ok) {
    throw new Error(`Supabase curriculum read failed with status ${response.status}.`);
  }
  return curriculumCourseRowSchema.array().parse(await response.json());
}

async function fetchPublicCurriculumLessons(): Promise<Lesson[]> {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!projectUrl && !publishableKey) return [];
  if (!projectUrl || !publishableKey) {
    throw new Error('Supabase curriculum configuration is incomplete.');
  }

  const lessonRowSchema = z.object({
    slug: z.string(),
    title: z.string(),
    summary: z.string().default(''),
    status: z.literal('published'),
    updated_at: z.string(),
    lesson_content: z.record(z.string(), z.unknown()),
    curriculum_modules: z.object({
      slug: z.string(),
      curriculum_phases: z.object({
        curriculum_courses: z.object({ slug: z.string() }),
      }),
    }),
  });

  const endpoint = new URL('/rest/v1/curriculum_chapters', projectUrl);
  endpoint.searchParams.set(
    'select',
    'slug,title,summary,status,updated_at,lesson_content,curriculum_modules!inner(slug,curriculum_phases!inner(curriculum_courses!inner(slug)))',
  );
  endpoint.searchParams.set('status', 'eq.published');
  endpoint.searchParams.set('order', 'sequence_order.asc');

  const response = await fetch(endpoint, {
    headers: { apikey: publishableKey, Accept: 'application/json' },
    next: { revalidate: 60, tags: ['curriculum-content', 'curriculum-lessons'] },
  });
  if (!response.ok) {
    throw new Error(`Supabase curriculum lesson read failed with status ${response.status}.`);
  }

  return lessonRowSchema.array().parse(await response.json()).map((row) => {
    const body = row.lesson_content;
    return lessonSchema.parse({
      courseSlug: row.curriculum_modules.curriculum_phases.curriculum_courses.slug,
      moduleSlug: row.curriculum_modules.slug,
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      status: 'published',
      updatedAt: row.updated_at,
      ...(typeof body.publishedAt === 'string' ? { publishedAt: body.publishedAt } : {}),
      durationMinutes: body.durationMinutes,
      outcomes: body.outcomes,
      blocks: body.blocks,
      sources: body.sources,
    });
  });
}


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
  const rows = await fetchPublicCurriculumCourses();
  if (rows === null) return getCourses();

  return rows.map((row) => {
    const supportingItem = (item: z.infer<typeof curriculumSupportingItemRowSchema>) => ({
      kind: item.item_kind,
      title: item.title,
      text: item.exact_text,
      sequenceOrder: item.sequence_order,
    });
    const phases = row.curriculum_phases
      .filter((phase) => phase.status !== 'archived')
      .sort((a, b) => a.sequence_order - b.sequence_order)
      .map((phase) => ({
        slug: phase.slug,
        title: editorialTitle(phase.title, phase.metadata),
        summary: phase.summary,
        sequenceOrder: phase.sequence_order,
        ...(phase.source_label ? { sourceLabel: phase.source_label } : {}),
        supportingItems: row.curriculum_supporting_items
          .filter((item) => item.phase_id === phase.id && item.module_id === null && item.chapter_id === null)
          .sort((a, b) => a.sequence_order - b.sequence_order)
          .map(supportingItem),
        modules: phase.curriculum_modules
          .filter((module) => module.status !== 'archived')
          .sort((a, b) => a.sequence_order - b.sequence_order)
          .map((module) => ({
            slug: module.slug,
            title: editorialTitle(module.title, module.metadata),
            summary: module.summary,
            sequenceOrder: module.sequence_order,
            ...(module.source_label ? { sourceLabel: module.source_label } : {}),
            supportingItems: row.curriculum_supporting_items
              .filter((item) => item.module_id === module.id && item.chapter_id === null)
              .sort((a, b) => a.sequence_order - b.sequence_order)
              .map(supportingItem),
            lessons: module.curriculum_chapters
              .filter((chapter) => chapter.status !== 'archived')
              .sort((a, b) => a.sequence_order - b.sequence_order)
              .map((chapter) => ({
                slug: chapter.slug,
                title: editorialTitle(chapter.title, chapter.metadata),
                summary: chapter.summary,
                status: chapter.status === 'published'
                  ? 'published' as const
                  : chapter.status === 'draft'
                    ? 'draft' as const
                    : 'planned' as const,
                supportingItems: row.curriculum_supporting_items
                  .filter((item) => item.chapter_id === chapter.id)
                  .sort((a, b) => a.sequence_order - b.sequence_order)
                  .map(supportingItem),
              })),
          })),
      }));
    const modules = phases.flatMap((phase) => phase.modules);

    return courseSchema.parse({
      slug: row.slug,
      title: row.title,
      description: editorialSummary(row.summary, row.metadata),
      level: row.level,
      status: row.status === 'published' ? 'published' : 'in-development',
      updatedAt: row.updated_at,
      outcomes: [],
      phases,
      modules,
      supportingItems: row.curriculum_supporting_items
        .filter((item) => item.phase_id === null && item.module_id === null && item.chapter_id === null)
        .sort((a, b) => a.sequence_order - b.sequence_order)
        .map(supportingItem),
    });
  });
}
export async function loadPublicCourseBySlug(slug: string): Promise<Course | undefined> {
  return (await loadPublicCourses()).find((course) => course.slug === slug);
}

export async function loadPublicLessons(): Promise<Lesson[]> {
  const entries = await getPublicCmsEntries('lesson');
  // Without Supabase, the new course outlines are present but no lesson bodies are published.
  // Keep legacy lesson examples available only to isolated tests, never as public fallback routes.
  if (entries === null) return [];

  const legacyLessons = entries.map((entry) => {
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

  const curriculumLessons = await fetchPublicCurriculumLessons();
  return [...legacyLessons, ...curriculumLessons];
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
