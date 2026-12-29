import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { getLessonBySlug } from '@/content/lessons';
import { applyLessonTeachingReview } from '@/content/lesson-reviews';
import { LessonKnowledgeCheck } from '@/components/learning/LessonKnowledgeCheck';
import { LessonPractice } from '@/components/learning/LessonPractice';
import { ProcessFlow } from '@/components/learning/ProcessFlow';
import { generateMetadata as generateLessonMetadata } from '@/app/courses/[slug]/lessons/[lessonSlug]/page';

afterEach(cleanup);

const courseSlug = 'ai-engineering-foundations';
const publicCourseSlug = 'ai-engineering';

describe('teaching revisions for published foundation lessons', () => {
  it('adds a layered architecture, interactive flow, process walkthrough, worked example and practice to lesson one', () => {
    const original = getLessonBySlug(courseSlug, 'llm-application-landscape');
    expect(original).toBeDefined();

    const revised = applyLessonTeachingReview(original!);
    const types = revised.blocks.map((block) => block.type);

    expect(revised.status).toBe('published');
    expect(revised.durationMinutes).toBe(30);
    expect(revised.outcomes).toContain('Trace a request through a complete model and tool cycle.');
    expect(revised.blocks.some((block) => block.type === 'architecture' && block.title === 'Core LLM application architecture')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'interactive_diagram' && block.title === 'Explore the model and tool boundary')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'process_flow')).toBe(true);
    expect(types).toContain('worked_example');
    expect(types).toContain('knowledge_check');
    expect(types).toContain('practice');
    expect(original?.durationMinutes).toBe(20);
    expect(original?.blocks.some((block) => block.type === 'worked_example')).toBe(false);
  });

  it('adds context and validation architecture, interactive graph, math, API example and practice to lesson two', () => {
    const original = getLessonBySlug(courseSlug, 'context-and-structured-outputs');
    expect(original).toBeDefined();

    const revised = applyLessonTeachingReview(original!);
    const types = revised.blocks.map((block) => block.type);
    const providerExample = revised.blocks.find(
      (block) => block.type === 'code' && block.label === 'Request structured output with the OpenAI Responses API',
    );

    expect(revised.status).toBe('published');
    expect(revised.durationMinutes).toBe(35);
    expect(revised.blocks.some((block) => block.type === 'architecture' && block.title === 'Assemble only the context this request needs')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'architecture' && block.title === 'Three validation layers between model output and action')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'interactive_diagram' && block.title === 'Explore the structured-output validation path')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'infographic')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'math')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'process_flow')).toBe(true);
    expect(revised.blocks.some((block) => block.type === 'knowledge_check' && block.question.startsWith('Why is sending the entire conversation history'))).toBe(true);
    expect(providerExample?.type).toBe('code');
    expect(providerExample?.type === 'code' && providerExample.code).toContain('zodTextFormat');
    expect(types).toContain('worked_example');
    expect(types).toContain('knowledge_check');
    expect(types).toContain('practice');
    expect(revised.blocks.some((block) => block.type === 'chart')).toBe(false);
    expect(original?.durationMinutes).toBe(25);
  });

  it('gives exactly one correct answer and useful feedback for each review question', () => {
    for (const slug of ['llm-application-landscape', 'context-and-structured-outputs']) {
      const original = getLessonBySlug(courseSlug, slug);
      const revised = applyLessonTeachingReview(original!);
      const checks = revised.blocks.filter((block) => block.type === 'knowledge_check');

      expect(checks.length).toBeGreaterThanOrEqual(2);
      for (const check of checks) {
        if (check.type !== 'knowledge_check') continue;
        expect(check.options.filter((option) => option.correct)).toHaveLength(1);
        expect(check.options.every((option) => option.feedback.length > 10)).toBe(true);
      }
    }
  });
});

describe('review preview publishing guard', () => {
  it('does not revive an archived lesson through a teaching-review query URL', async () => {
    const previous = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = 'preview';
    try {
      const metadata = await generateLessonMetadata({
        params: Promise.resolve({
          slug: publicCourseSlug,
          lessonSlug: 'llm-application-landscape',
        }),
        searchParams: Promise.resolve({ review: 'teaching-v2' }),
      });
      expect(metadata.robots).toEqual({ index: false, follow: false });
      expect(metadata.title).toContain('Lesson not found');
    } finally {
      if (previous === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = previous;
    }
  });

  it('keeps archived lesson URLs unavailable outside Vercel Preview as well', async () => {
    const previous = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = 'production';
    try {
      const metadata = await generateLessonMetadata({
        params: Promise.resolve({
          slug: courseSlug,
          lessonSlug: 'llm-application-landscape',
        }),
        searchParams: Promise.resolve({ review: 'teaching-v2' }),
      });
      expect(metadata.robots).toEqual({ index: false, follow: false });
      expect(metadata.title).toContain('Lesson not found');
    } finally {
      if (previous === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = previous;
    }
  });
});

describe('interactive lesson learning blocks', () => {
  it('gives immediate, answer-specific knowledge-check feedback and lets a learner retry', () => {
    const original = getLessonBySlug(courseSlug, 'llm-application-landscape');
    const revised = applyLessonTeachingReview(original!);
    const check = revised.blocks.find((block) => block.type === 'knowledge_check');

    expect(check?.type).toBe('knowledge_check');
    if (check?.type !== 'knowledge_check') return;

    render(<LessonKnowledgeCheck block={check} />);
    fireEvent.click(screen.getByRole('radio', { name: /execute it because the tool arguments match the schema/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));

    expect(screen.getByText(/Not quite/i)).toBeInTheDocument();
    expect(screen.getByText(/Schema validity proves only that the arguments/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled();
  });

  it('lets learners move through a process flow one step at a time', () => {
    const original = getLessonBySlug(courseSlug, 'context-and-structured-outputs');
    const revised = applyLessonTeachingReview(original!);
    const flow = revised.blocks.find((block) => block.type === 'process_flow');

    expect(flow?.type).toBe('process_flow');
    if (flow?.type !== 'process_flow') return;

    render(<ProcessFlow block={flow} />);
    expect(screen.getByRole('button', { name: /Classify response/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByRole('button', { name: /Parse and extract/i })).toHaveAttribute('aria-current', 'step');
  });

  it('reveals hints and a model solution only when requested', () => {
    const original = getLessonBySlug(courseSlug, 'context-and-structured-outputs');
    const revised = applyLessonTeachingReview(original!);
    const practice = revised.blocks.find((block) => block.type === 'practice');

    expect(practice?.type).toBe('practice');
    if (practice?.type !== 'practice') return;

    render(<LessonPractice block={practice} />);
    expect(screen.getByRole('textbox', { name: 'Work through your answer' })).toBeInTheDocument();

    const solutionSummary = screen.getByText('Compare with a model approach');
    const solutionDetails = solutionSummary.closest('details');
    expect(solutionDetails).not.toHaveAttribute('open');

    fireEvent.click(solutionSummary);
    expect(solutionDetails).toHaveAttribute('open');
    expect(screen.getByText(/Use a strict object with a non-empty title/i)).toBeInTheDocument();
  });
});
