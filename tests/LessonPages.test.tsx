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
    expect(getLessons()).toHaveLength(10);
    expect(getLessons().filter((item) => item.courseSlug === courseSlug)).toHaveLength(8);
    const third = getLessonBySlug(courseSlug, 'embeddings-and-semantic-search');
    expect(third?.status).toBe('draft');
    expect(third?.moduleSlug).toBe('retrieval-and-knowledge');
    const fourth = getLessonBySlug(courseSlug, 'retrieval-augmented-generation');
    expect(fourth?.status).toBe('draft');
    expect(fourth?.moduleSlug).toBe('retrieval-and-knowledge');
    const fifth = getLessonBySlug(courseSlug, 'tool-contracts');
    expect(fifth?.status).toBe('draft');
    expect(fifth?.moduleSlug).toBe('tools-and-agent-workflows');
    const sixth = getLessonBySlug(courseSlug, 'agent-orchestration');
    expect(sixth?.status).toBe('draft');
    expect(sixth?.moduleSlug).toBe('tools-and-agent-workflows');
    const seventh = getLessonBySlug(courseSlug, 'evaluating-llm-systems');
    expect(seventh?.status).toBe('draft');
    expect(seventh?.moduleSlug).toBe('evaluation-and-trust');
    const eighth = getLessonBySlug(courseSlug, 'safety-privacy-and-observability');
    expect(eighth?.status).toBe('draft');
    expect(eighth?.moduleSlug).toBe('evaluation-and-trust');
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
    expect(screen.getByRole('link', { name: `Previous lesson: The LLM application landscape` })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/${firstLessonSlug}`,
    );
    expect(screen.getByRole('link', { name: 'Next lesson: Embeddings and semantic search' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/embeddings-and-semantic-search`,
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

  it('renders the embeddings lesson with a Python semantic-search example', async () => {
    const page = await LessonPage({
      params: Promise.resolve({
        slug: courseSlug,
        lessonSlug: 'embeddings-and-semantic-search',
      }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Embeddings and semantic search',
    );
    expect(screen.getByText('A small semantic-search example with Sentence Transformers')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Vector embeddings/i })).toHaveAttribute(
      'href',
      'https://developers.openai.com/api/docs/guides/embeddings',
    );
    expect(screen.getByRole('link', { name: 'Previous lesson: Context and structured outputs' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/${secondLessonSlug}`,
    );
    expect(screen.getByRole('link', { name: 'Next lesson: Retrieval-augmented generation' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/retrieval-augmented-generation`,
    );
  });

  it('renders the RAG lesson with a draft notice, evidence flow and security references', async () => {
    const page = await LessonPage({
      params: Promise.resolve({
        slug: courseSlug,
        lessonSlug: 'retrieval-augmented-generation',
      }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Retrieval-augmented generation',
    );
    expect(screen.getByText('Illustrative, provider-neutral RAG request flow')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Retrieval$/i })).toHaveAttribute(
      'href',
      'https://developers.openai.com/api/docs/guides/retrieval',
    );
    expect(screen.getByRole('link', { name: /LLM01:2026 Prompt Injection/i })).toHaveAttribute(
      'href',
      'https://genai.owasp.org/llm2026/llm012026-prompt-injection/',
    );
    expect(screen.getByRole('link', { name: 'Previous lesson: Embeddings and semantic search' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/embeddings-and-semantic-search`,
    );
  });

  it('renders the tool-contract lesson with validation and provider references', async () => {
    const page = await LessonPage({
      params: Promise.resolve({ slug: courseSlug, lessonSlug: 'tool-contracts' }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Tool contracts and validation',
    );
    expect(screen.getByText('Illustrative TypeScript boundary checks')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Function calling/i })).toHaveAttribute(
      'href',
      'https://developers.openai.com/api/docs/guides/function-calling',
    );
    expect(screen.getByRole('link', { name: 'Previous lesson: Retrieval-augmented generation' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/retrieval-augmented-generation`,
    );
  });

  it('renders the orchestration lesson with persistence and tracing references', async () => {
    const page = await LessonPage({
      params: Promise.resolve({ slug: courseSlug, lessonSlug: 'agent-orchestration' }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Agent orchestration and state',
    );
    expect(screen.getByText('Provider-neutral orchestration sketch')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Persistence/i })).toHaveAttribute(
      'href',
      'https://docs.langchain.com/oss/python/langgraph/persistence',
    );
    expect(screen.getByRole('link', { name: /Tracing/i })).toHaveAttribute(
      'href',
      'https://openai.github.io/openai-agents-python/tracing/',
    );
    expect(screen.getByRole('link', { name: 'Previous lesson: Tool contracts and validation' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/tool-contracts`,
    );
  });

  it('renders the evaluation lesson with eval dataset example and official references', async () => {
    const page = await LessonPage({
      params: Promise.resolve({ slug: courseSlug, lessonSlug: 'evaluating-llm-systems' }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Evaluating LLM systems',
    );
    expect(screen.getByText('A small, provider-neutral evaluation case')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Evaluation best practices/i })).toHaveAttribute(
      'href',
      'https://developers.openai.com/api/docs/guides/evaluation-best-practices',
    );
    expect(screen.getByRole('link', { name: /Evaluation concepts/i })).toHaveAttribute(
      'href',
      'https://docs.langchain.com/langsmith/evaluation-concepts',
    );
    expect(screen.getByRole('link', { name: 'Previous lesson: Agent orchestration and state' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/agent-orchestration`,
    );
  });

  it('renders the safety lesson with privacy and observability references', async () => {
    const page = await LessonPage({
      params: Promise.resolve({ slug: courseSlug, lessonSlug: 'safety-privacy-and-observability' }),
    });

    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Safety, privacy and observability',
    );
    expect(screen.getByText('A safe-by-default telemetry event shape')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Top 10 for LLM Applications/i })).toHaveAttribute(
      'href',
      'https://genai.owasp.org/top-10-for-llm-applications-2026/',
    );
    expect(screen.getByRole('link', { name: /Generative AI Profile/i })).toHaveAttribute(
      'href',
      'https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence',
    );
    expect(screen.getByRole('link', { name: 'Previous lesson: Evaluating LLM systems' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/evaluating-llm-systems`,
    );
  });

  it('excludes every draft lesson from search indexing and the sitemap', async () => {
    for (const lessonSlug of [firstLessonSlug, secondLessonSlug, 'embeddings-and-semantic-search', 'retrieval-augmented-generation', 'tool-contracts', 'agent-orchestration', 'evaluating-llm-systems', 'safety-privacy-and-observability']) {
      const metadata = await generateLessonMetadata({
        params: Promise.resolve({ slug: courseSlug, lessonSlug }),
      });

      expect(metadata.robots).toEqual({ index: false, follow: false });
      expect((await sitemap()).map((entry) => entry.url)).not.toContain(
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
    expect(screen.getByRole('link', { name: 'Embeddings and semantic search' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/embeddings-and-semantic-search`,
    );
    expect(screen.getByRole('link', { name: 'Retrieval-augmented generation' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/retrieval-augmented-generation`,
    );
    expect(screen.getByRole('link', { name: 'Tool contracts and validation' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/tool-contracts`,
    );
    expect(screen.getByRole('link', { name: 'Agent orchestration and state' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/agent-orchestration`,
    );
    expect(screen.getByRole('link', { name: 'Evaluating LLM systems' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/evaluating-llm-systems`,
    );
    expect(screen.getByRole('link', { name: 'Safety, privacy and observability' })).toHaveAttribute(
      'href',
      `/courses/${courseSlug}/lessons/safety-privacy-and-observability`,
    );
    expect(screen.getByText(/Draft lesson previews are available for review/i)).toBeInTheDocument();
    expect(screen.getByText('In development')).toBeInTheDocument();
  });
});
