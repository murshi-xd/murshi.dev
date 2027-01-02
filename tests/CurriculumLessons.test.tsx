import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LessonPage from '@/app/courses/[slug]/lessons/[lessonSlug]/page';
import { loadPublicLessonBySlug, loadPublicLessonRefs } from '@/content/cms-readers';

const courseSlug = 'ai-engineering';
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const requests: URL[] = [];

function respondWith(handler: (url: URL) => unknown[]) {
  vi.stubGlobal('fetch', vi.fn(async (input: URL) => {
    requests.push(input);
    return new Response(JSON.stringify(input.pathname.endsWith('/content_entries') ? [] : handler(input)));
  }));
}

function lessonRow(slug: string, title: string, phaseOrder: number, moduleOrder: number) {
  return {
    slug,
    title,
    summary: 'A summary.',
    status: 'published',
    updated_at: '2027-01-01T00:00:00Z',
    sequence_order: 1,
    lesson_content: {
      durationMinutes: 5,
      outcomes: ['Understand it'],
      blocks: [{ type: 'paragraph', text: 'Lesson body.' }],
      sources: [{ title: 'Source', publisher: 'Publisher', url: 'https://example.com/source' }],
    },
    curriculum_modules: {
      slug: `module-${moduleOrder}`,
      sequence_order: moduleOrder,
      curriculum_phases: { sequence_order: phaseOrder, curriculum_courses: { slug: courseSlug } },
    },
  };
}

beforeEach(() => {
  requests.length = 0;
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('published curriculum lessons', () => {
  it.each([1000, 400])('lists every lesson when the server returns at most %i rows', async (cap) => {
    respondWith((url) => {
      const offset = Number(url.searchParams.get('offset'));
      const count = Math.max(0, Math.min(cap, Number(url.searchParams.get('limit')), 2500 - offset));
      return Array.from({ length: count }, (_, i) => lessonRow(`lesson-${offset + i}`, 'Lesson', 1, 1));
    });

    const refs = await loadPublicLessonRefs();

    expect(new Set(refs.map((ref) => ref.slug)).size).toBe(2500);
    const chapterRequests = requests.filter((url) => url.pathname.endsWith('/curriculum_chapters'));
    expect(chapterRequests.every((url) => !url.searchParams.get('select')?.includes('lesson_content'))).toBe(true);
  });

  it('requests one lesson and uses course order when two modules share its slug', async () => {
    respondWith(() => [lessonRow('shared', 'Later', 2, 1), lessonRow('shared', 'Earlier', 1, 9)]);

    const lesson = await loadPublicLessonBySlug(courseSlug, 'shared');

    expect(lesson?.title).toBe('Earlier');
    expect(requests).toHaveLength(1);
    expect(requests[0].searchParams.get('slug')).toBe('eq.shared');
  });

  it('does not query the database for an invalid address', async () => {
    respondWith(() => []);

    expect(await loadPublicLessonBySlug(courseSlug, 'Not*Valid')).toBeUndefined();
    expect(requests).toHaveLength(0);
  });

  function respondWithCourse() {
    const chapter = (id: number, order: number, status = 'published') => ({
      id: uuid(id), slug: `lesson-${id}`, title: `Lesson ${id}`, summary: '', status, sequence_order: order,
    });
    const courseModule = (id: number, order: number, chapters: unknown[]) => ({
      id: uuid(id), slug: `module-${id}`, title: `Module ${id}`, summary: '', status: 'published', sequence_order: order, curriculum_chapters: chapters,
    });
    respondWith((url) => url.pathname.endsWith('/curriculum_chapters')
      ? [lessonRow('lesson-2', 'Lesson 2', 1, 1)]
      : [{
          id: uuid(90), slug: courseSlug, title: 'AI Engineering', summary: 'Course.', level: 'All levels',
          status: 'in_development', updated_at: '2027-01-01T00:00:00Z', sort_order: 1, curriculum_supporting_items: [],
          curriculum_phases: [{
            id: uuid(80), slug: 'phase', title: 'Phase', summary: '', status: 'published', sequence_order: 1,
            curriculum_modules: [
              courseModule(71, 1, [chapter(1, 1), chapter(2, 2), chapter(3, 3, 'draft')]),
              courseModule(72, 2, [chapter(4, 1)]),
            ],
          }],
        }]);
  }

  it('links to the neighbouring lessons across modules in course order', async () => {
    respondWithCourse();

    render(await LessonPage({ params: Promise.resolve({ slug: courseSlug, lessonSlug: 'lesson-2' }) }));

    expect(screen.getByRole('link', { name: 'Previous lesson: Lesson 1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next lesson: Lesson 4' })).toBeInTheDocument();
    expect(screen.getByText('Lesson body.')).toBeInTheDocument();
    expect(screen.queryByText(/Teaching revision preview/)).toBeNull();
  });

  it('marks a lesson as a revision preview only on a preview deployment that asks for it', async () => {
    const address = {
      params: Promise.resolve({ slug: courseSlug, lessonSlug: 'lesson-2' }),
      searchParams: Promise.resolve({ review: 'teaching-v2' }),
    };
    const notice = 'Teaching revision preview · not yet applied to the published Supabase lesson';

    respondWithCourse();
    vi.stubEnv('VERCEL_ENV', 'preview');
    const preview = render(await LessonPage(address));
    expect(screen.getByText(notice)).toBeInTheDocument();
    expect(screen.queryByText('Coming soon')).toBeNull();
    expect(screen.queryByText(/being prepared/)).toBeNull();
    preview.unmount();

    vi.stubEnv('VERCEL_ENV', 'production');
    render(await LessonPage(address));
    expect(screen.queryByText(notice)).toBeNull();
    expect(screen.queryByText('Coming soon')).toBeNull();
  });
});
