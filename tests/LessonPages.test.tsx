import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import CourseDetailPage from '@/app/courses/[slug]/page';
import { generateMetadata as generateLessonMetadata } from '@/app/courses/[slug]/lessons/[lessonSlug]/page';
import { getCourseBySlug, getCourses } from '@/content/courses';
import { loadPublicLessons } from '@/content/cms-readers';
import sitemap from '@/app/sitemap';

afterEach(cleanup);

describe('normalized curriculum routes', () => {
  it('exposes the four canonical courses and their phase outlines', () => {
    const courses = getCourses();

    expect(courses).toHaveLength(4);
    expect(courses.map((course) => course.slug)).toEqual([
      'ai-assisted-software-engineering',
      'ai-engineering',
      'system-design-architecture',
      'cloud-production-engineering',
    ]);
    expect(courses.every((course) => course.status === 'in-development')).toBe(true);

    expect(getCourseBySlug('ai-engineering-foundations')).toBeUndefined();
    expect(getCourseBySlug('production-ready-llm-systems')).toBeUndefined();

    expect(getCourseBySlug('ai-assisted-software-engineering')?.phases).toHaveLength(15);
    expect(getCourseBySlug('ai-engineering')?.phases).toHaveLength(11);
    expect(getCourseBySlug('system-design-architecture')?.phases).toHaveLength(13);
    expect(getCourseBySlug('cloud-production-engineering')?.phases).toHaveLength(5);
  });

  it('renders the AI Engineering course outline without publishing lesson bodies', async () => {
    const page = await CourseDetailPage({
      params: Promise.resolve({ slug: 'ai-engineering' }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI Engineering');
    expect(screen.getByRole('heading', { name: 'Curriculum outline' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Computer and Programming Fundamentals' })).toBeInTheDocument();
    expect(screen.getByText('Course preview').closest('.brand-card')).toHaveClass('course-preview-card');
    expect(screen.queryByRole('link', { name: /lesson/i })).not.toBeInTheDocument();
  });

  it('does not expose legacy lesson fixtures as public lessons when Supabase is absent', async () => {
    expect(await loadPublicLessons()).toEqual([]);
  });

  it('keeps an un-authored chapter route out of indexing', async () => {
    const metadata = await generateLessonMetadata({
      params: Promise.resolve({
        slug: 'ai-engineering',
        lessonSlug: 'not-yet-authored',
      }),
    });

    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.title).toContain('Lesson not found');
  });

  it('does not add in-development courses or un-authored lessons to the sitemap', async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).not.toContain('https://murshi.dev/courses/ai-engineering-foundations');
    expect(urls).not.toContain('https://murshi.dev/courses/production-ready-llm-systems');
    expect(urls).not.toContain('https://murshi.dev/courses/ai-engineering');
    expect(urls).not.toContain('https://murshi.dev/courses/ai-engineering/lessons/llm-application-landscape');
  });
});
