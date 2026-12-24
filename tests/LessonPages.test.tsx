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

describe('course lessons', () => {
  it('keeps the first lesson in draft until reviewed', () => {
    const lesson = getLessonBySlug(
      'ai-engineering-foundations',
      'llm-application-landscape',
    );

    expect(lesson).toBeDefined();
    expect(lesson?.status).toBe('draft');
    expect(lesson?.sources.length).toBeGreaterThanOrEqual(3);
    expect(getLessons()).toHaveLength(1);
    expect(getCourseBySlug('ai-engineering-foundations')?.status).toBe('in-development');
  });

  it('renders a labelled draft lesson with learning outcomes and references', async () => {
    const page = await LessonPage({
      params: Promise.resolve({
        slug: 'ai-engineering-foundations',
        lessonSlug: 'llm-application-landscape',
      }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'The LLM application landscape',
    );
    expect(screen.getByText('Draft lesson')).toBeInTheDocument();
    expect(screen.getByText(/not part of a published course/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'References and further reading' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Function calling/i })).toHaveAttribute(
      'href',
      'https://developers.openai.com/api/docs/guides/function-calling',
    );
    expect(screen.getByRole('heading', { name: 'In this lesson' })).toBeInTheDocument();
  });

  it('excludes draft lessons from search indexing', async () => {
    const metadata = await generateLessonMetadata({
      params: Promise.resolve({
        slug: 'ai-engineering-foundations',
        lessonSlug: 'llm-application-landscape',
      }),
    });

    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(sitemap().map((entry) => entry.url)).not.toContain(
      'https://murshi.dev/courses/ai-engineering-foundations/lessons/llm-application-landscape',
    );
  });

  it('links to the draft lesson from the course outline without publishing the course', async () => {
    const page = await CourseDetailPage({
      params: Promise.resolve({ slug: 'ai-engineering-foundations' }),
    });

    render(page);

    expect(screen.getByRole('link', {
      name: 'The LLM application landscape',
    })).toHaveAttribute(
      'href',
      '/courses/ai-engineering-foundations/lessons/llm-application-landscape',
    );
    expect(screen.getByText('In development')).toBeInTheDocument();
  });
});
