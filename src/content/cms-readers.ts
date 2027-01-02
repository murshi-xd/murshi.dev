import 'server-only';
import { z } from 'zod';
import { getPublicCmsEntries, type CmsEntry } from '@/lib/cms';
import { articleSchema, getArticlesForReview, type Article } from '@/content/articles';
import { courseSchema, getCourseBySlug, getCourses, type Course } from '@/content/courses';
import { lessonSchema, type Lesson } from '@/content/lessons';
import { learningPathSchema, learningPaths, type LearningPath } from '@/content/learning-paths';
import { projectSchema, getProjects, type Project } from '@/content/projects';
import { profileSchema, profile, type Profile } from '@/content/profile';
import { editorialTitle, editorialSummary } from '@/content/curriculum-editorial';
import { getLocalLesson, getLocalLessons } from './local-lessons';

type JsonObject = Record<string, unknown>;
const body = (entry: CmsEntry): JsonObject => entry.content;

const curriculumStatusSchema = z.enum(['not_started', 'draft', 'review', 'published', 'archived']);

const curriculumChapterRowSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().default(''),
  status: curriculumStatusSchema,
  sequence_order: z.number().int(),
  display_title: z.string().nullable().optional(),
});

const curriculumModuleRowSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().default(''),
  status: curriculumStatusSchema,
  sequence_order: z.number().int(),
  display_title: z.string().nullable().optional(),
  curriculum_chapters: z.array(curriculumChapterRowSchema).default([]),
});

const curriculumPhaseRowSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  summary: z.string().default(''),
  status: curriculumStatusSchema,
  sequence_order: z.number().int(),
  display_title: z.string().nullable().optional(),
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
  display_summary: z.string().nullable().optional(),
  curriculum_phases: z.array(curriculumPhaseRowSchema).default([]),
  curriculum_supporting_items: z.array(curriculumSupportingItemRowSchema).default([]),
});

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const curriculumPageSize = 1000;

/** null means Supabase is not configured, allowing the local-first fallback. */
async function fetchCurriculumRows(
  table: 'curriculum_courses' | 'curriculum_chapters',
  params: Record<string, string>,
  tag: 'curriculum-courses' | 'curriculum-lessons',
): Promise<unknown[] | null> {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!projectUrl && !publishableKey) return null;
  if (!projectUrl || !publishableKey) {
    throw new Error('Supabase curriculum configuration is incomplete.');
  }

  const endpoint = new URL(`/rest/v1/${table}`, projectUrl);
  for (const [name, value] of Object.entries(params)) endpoint.searchParams.set(name, value);

  const response = await fetch(endpoint, {
    headers: { apikey: publishableKey, Accept: 'application/json' },
    next: { revalidate: 60, tags: ['curriculum-content', tag] },
  });
  if (!response.ok) {
    throw new Error(`Supabase curriculum read of ${table} failed with status ${response.status}.`);
  }
  return z.array(z.unknown()).parse(await response.json());
}

async function fetchPublicCurriculumCourses(slug?: string) {
  const rows = await fetchCurriculumRows('curriculum_courses', {
    select:
      'id,slug,title,summary,level,status,updated_at,sort_order,display_summary:metadata->>display_summary,curriculum_phases(id,slug,title,summary,status,sequence_order,display_title:metadata->>display_title,curriculum_modules(id,slug,title,summary,status,sequence_order,display_title:metadata->>display_title,curriculum_chapters(id,slug,title,summary,status,sequence_order,display_title:metadata->>display_title))),curriculum_supporting_items(id,phase_id,module_id,chapter_id,item_kind,title,exact_text,sequence_order)',
    status: 'in.(in_development,published)',
    ...(slug ? { slug: `eq.${slug}` } : {}),
    order: 'sort_order.asc',
    'curriculum_phases.order': 'sequence_order.asc',
    'curriculum_phases.curriculum_modules.order': 'sequence_order.asc',
    'curriculum_phases.curriculum_modules.curriculum_chapters.order': 'sequence_order.asc',
  }, 'curriculum-courses');
  return rows && curriculumCourseRowSchema.array().parse(rows);
}

const curriculumLessonRefRowSchema = z.object({
  slug: z.string(),
  updated_at: z.string(),
  curriculum_modules: z.object({
    curriculum_phases: z.object({
      curriculum_courses: z.object({ slug: z.string() }),
    }),
  }),
});

const curriculumLessonRowSchema = z.object({
  slug: z.string(),
  title: z.string(),
  summary: z.string().default(''),
  status: z.literal('published'),
  updated_at: z.string(),
  sequence_order: z.number().int(),
  lesson_content: z.record(z.string(), z.unknown()),
  curriculum_modules: z.object({
    slug: z.string(),
    sequence_order: z.number().int(),
    curriculum_phases: z.object({
      sequence_order: z.number().int(),
      curriculum_courses: z.object({ slug: z.string() }),
    }),
  }),
});

/** Supabase caps each response, so read every page instead of silently losing lessons. */
async function fetchPublishedCurriculumLessonRefs() {
  const refs: z.infer<typeof curriculumLessonRefRowSchema>[] = [];

  for (;;) {
    const rows = await fetchCurriculumRows('curriculum_chapters', {
      select: 'slug,updated_at,curriculum_modules!inner(curriculum_phases!inner(curriculum_courses!inner(slug)))',
      status: 'eq.published',
      order: 'id.asc',
      limit: String(curriculumPageSize),
      offset: String(refs.length),
    }, 'curriculum-lessons');
    // Stop on an empty page, not a short one: the server's cap may be below our page size.
    if (!rows?.length) return refs;
    refs.push(...curriculumLessonRefRowSchema.array().parse(rows));
  }
}

async function fetchPublishedCurriculumLesson(courseSlug: string, lessonSlug: string) {
  const rows = await fetchCurriculumRows('curriculum_chapters', {
    select:
      'slug,title,summary,status,updated_at,sequence_order,lesson_content,curriculum_modules!inner(slug,sequence_order,curriculum_phases!inner(sequence_order,curriculum_courses!inner(slug)))',
    status: 'eq.published',
    slug: `eq.${lessonSlug}`,
    'curriculum_modules.curriculum_phases.curriculum_courses.slug': `eq.${courseSlug}`,
  }, 'curriculum-lessons');

  // Slugs are unique per module, not per course. If two match, use the first in course order.
  return curriculumLessonRowSchema.array().parse(rows ?? []).sort((a, b) =>
    a.curriculum_modules.curriculum_phases.sequence_order - b.curriculum_modules.curriculum_phases.sequence_order
    || a.curriculum_modules.sequence_order - b.curriculum_modules.sequence_order
    || a.sequence_order - b.sequence_order)[0];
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

type CurriculumCourseRow = z.infer<typeof curriculumCourseRowSchema>;

export async function loadPublicCourses(): Promise<Course[]> {
  const rows = await fetchPublicCurriculumCourses();
  return rows === null ? getCourses() : rows.map(toCourse);
}

export async function loadPublicCourseBySlug(slug: string): Promise<Course | undefined> {
  if (!slugPattern.test(slug)) return undefined;
  const rows = await fetchPublicCurriculumCourses(slug);
  if (rows === null) return getCourseBySlug(slug);
  return rows[0] && toCourse(rows[0]);
}

function toCourse(row: CurriculumCourseRow): Course {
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
      title: editorialTitle(phase.title, phase.display_title),
      summary: phase.summary,
      sequenceOrder: phase.sequence_order,
      supportingItems: row.curriculum_supporting_items
        .filter((item) => item.phase_id === phase.id && item.module_id === null && item.chapter_id === null)
        .sort((a, b) => a.sequence_order - b.sequence_order)
        .map(supportingItem),
      modules: phase.curriculum_modules
        .filter((module) => module.status !== 'archived')
        .sort((a, b) => a.sequence_order - b.sequence_order)
        .map((module) => ({
          slug: module.slug,
          title: editorialTitle(module.title, module.display_title),
          summary: module.summary,
          sequenceOrder: module.sequence_order,
          supportingItems: row.curriculum_supporting_items
            .filter((item) => item.module_id === module.id && item.chapter_id === null)
            .sort((a, b) => a.sequence_order - b.sequence_order)
            .map(supportingItem),
          lessons: module.curriculum_chapters
            .filter((chapter) => chapter.status !== 'archived')
            .sort((a, b) => a.sequence_order - b.sequence_order)
            .map((chapter) => ({ chapter, local: getLocalLesson(row.slug, chapter.slug) }))
            .map(({ chapter, local }) => ({
              slug: chapter.slug,
              title: editorialTitle(chapter.title, chapter.display_title),
              summary: chapter.summary || local?.summary || '',
              // A chapter written on this machine reads as available here, and only here.
              status: chapter.status === 'published' || local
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
    description: editorialSummary(row.summary, row.display_summary),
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
}

export type LessonRef = { courseSlug: string; slug: string; updatedAt: string };

/** Addresses of every published lesson, without lesson bodies. */
export async function loadPublicLessonRefs(): Promise<LessonRef[]> {
  const [legacyEntries, curriculumRefs] = await Promise.all([
    getPublicCmsEntries('lesson'),
    fetchPublishedCurriculumLessonRefs(),
  ]);
  const refs = [
    ...getLocalLessons().map((lesson) => ({
      courseSlug: lesson.courseSlug,
      slug: lesson.slug,
      updatedAt: lesson.updatedAt ?? lesson.publishedAt ?? '',
    })),
    ...curriculumRefs.map((row) => ({
      courseSlug: row.curriculum_modules.curriculum_phases.curriculum_courses.slug,
      slug: row.slug,
      updatedAt: row.updated_at,
    })),
    ...(legacyEntries ?? []).map((entry) => ({
      courseSlug: z.string().parse(entry.content.courseSlug),
      slug: entry.slug,
      updatedAt: entry.updated_at,
    })),
  ];
  // Two refs with one address would be the same page, so keep the first.
  const seen = new Set<string>();
  return refs.filter((ref) => {
    const address = `${ref.courseSlug}/${ref.slug}`;
    if (seen.has(address)) return false;
    seen.add(address);
    return true;
  });
}

export async function loadPublicLessonBySlug(
  courseSlug: string,
  lessonSlug: string,
): Promise<Lesson | undefined> {
  if (!slugPattern.test(courseSlug) || !slugPattern.test(lessonSlug)) return undefined;

  const row = await fetchPublishedCurriculumLesson(courseSlug, lessonSlug);
  if (row) {
    const content = row.lesson_content;
    return lessonSchema.parse({
      courseSlug,
      moduleSlug: row.curriculum_modules.slug,
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      status: 'published',
      updatedAt: row.updated_at,
      ...(typeof content.publishedAt === 'string' ? { publishedAt: content.publishedAt } : {}),
      durationMinutes: content.durationMinutes,
      outcomes: content.outcomes,
      blocks: content.blocks,
      sources: content.sources,
    });
  }

  const local = getLocalLesson(courseSlug, lessonSlug);
  if (local) return local;

  const legacyEntries = await getPublicCmsEntries('lesson', lessonSlug);
  const entry = legacyEntries?.find((item) => item.content.courseSlug === courseSlug);
  if (!entry) return undefined;
  const content = body(entry);
  return lessonSchema.parse({
    courseSlug,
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
      ...(content.website ? { website: content.website } : {}),
      ...(typeof content.updatedAt === 'string' ? { updatedAt: content.updatedAt } : {}),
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
