import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import LessonPage, {
  generateMetadata as generateLessonMetadata,
} from '@/app/courses/[slug]/lessons/[lessonSlug]/page';
import CourseDetailPage from '@/app/courses/[slug]/page';
import { getCourseBySlug } from '@/content/courses';
import { getLessonBySlug, getLessons } from '@/content/lessons';
import sitemap from '@/app/sitemap';

afterEach(cleanup);

const courseSlug = 'ai-engineering-foundations';
const firstLessonSlug = 'llm-application-landscape';
const secondLessonSlug = 'context-and-structured-outputs';

describe('course lessons', () => {
  it('keeps both first-module lessons in draft until reviewed', () => {
    const first = getLessonBySlug(courseSlug, firstLessonSlug);
    const second = getLessonBySlug(courseSlug, secondLessonSlug);

    expect(first?.status).toBe('draft');
    expect(second?.status).toBe('draft');
    expect(second?.sources.length).toBeGreaterThanOrEqual(3);
    expect(getLessons()).toHaveLength(2);
    expect(getCourseBySlug(courseSlug)?.status).toBe('in-development');
  });

  it('renders structured-output examples and references in the second lesson', async () => {
    const page = await LessonPage({
      params: Promise.resolve({ slug: courseSlug, lessonSlug: secondLessonSlug }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Context and structured outputs',
    );
    expect(screen.getByText('Draft lesson')).toBeInTheDocument();
    expect(screen.getByText('A small JSON Schema')).toBeInTheDocument();
    expect(screen.getByText('Validate shape and a domain constraint with Zod')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Structured model outputs/i })).toHaveAttribute(
      'href',
      'https://developers.openai.com/api/docs/guides/structured-outputs',
    );
    expect(screen.getByRole('link', { name: /Previous lesson: The LLM application landscape/i })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/${firstLessonSlug}`,
    );
  });

  it('keeps the first lesson linked to the next lesson', async () => {
    const page = await LessonPage({
      params: Promise.resolve({ slug: courseSlug, lessonSlug: firstLessonSlug }),
    });

    render(page);

    expect(screen.getByRole('link', { name: /Next lesson: Context and structured outputs/i })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/${secondLessonSlug}`,
    );
  });

  it('excludes every draft lesson from search indexing and the sitemap', async () => {
    for (const lessonSlug of [firstLessonSlug, secondLessonSlug]) {
      const metadata = await generateLessonMetadata({
        params: Promise.resolve({ slug: courseSlug, lessonSlug }),
      });

      expect(metadata.robots).toEqual({ index: false, follow: false });
      expect(sitemap().map((entry) => entry.url)).not.toContain(
        `https://murshi.dev/courses/${courseSlug}/lessons/${lessonSlug}`,
      );
    }
  });

  it('shows draft previews in the course outline without publishing the course', async () => {
    const page = await CourseDetailPage({
      params: Promise.resolve({ slug: courseSlug }),
    });

    render(page);

    expect(screen.getByRole('link', { name: 'The LLM application landscape' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/${firstLessonSlug}`,
    );
    expect(screen.getByRole('link', { name: 'Context and structured outputs' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/${secondLessonSlug}`,
    );
    expect(screen.getByText(/Draft lesson previews are available for review/i)).toBeInTheDocument();
    expect(screen.getByText('In development')).toBeInTheDocument();
  });
});
