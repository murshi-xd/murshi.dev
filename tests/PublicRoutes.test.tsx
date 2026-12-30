import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import BlogPage from '@/app/blog/page';
import ContactPage from '@/app/contact/page';
import CookiesPage from '@/app/cookies/page';
import CourseDetailPage from '@/app/courses/[slug]/page';
import LessonPage from '@/app/courses/[slug]/lessons/[lessonSlug]/page';
import HomePage from '@/app/page';
import LearnPage from '@/app/learn/page';
import ResourcesPage from '@/app/resources/page';
import { getCourseBySlug, getCourses } from '@/content/courses';
import { learningPaths } from '@/content/learning-paths';
import { getCaseStudyProjects } from '@/content/projects';
import NotFound from '@/app/not-found';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';

afterEach(cleanup);

describe('public information pages', () => {
  it('describes analytics controls without rendering a tracking identifier', () => {
    render(<CookiesPage />);

    expect(screen.getByRole('heading', { name: 'Cookie and analytics notice.' })).toBeInTheDocument();
    expect(screen.getByText(/Google Analytics 4 through Google Tag Manager/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/G-[A-Z0-9]{6,}/);
  });

  it('provides accessible page landmarks, skip navigation and a native mobile menu', async () => {
    render(await HomePage());

    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Footer navigation' })).toBeInTheDocument();

    const menuSummary = screen.getByLabelText('Toggle navigation menu');
    expect(menuSummary.tagName).toBe('SUMMARY');
    expect(menuSummary.parentElement?.tagName).toBe('DETAILS');
  });


  it('uses the landing page as the About destination and preserves profile content', async () => {
    render(await HomePage());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Muhammed Murshid.',
    );
    expect(screen.getByRole('heading', { name: 'Professional journey' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'An engineering toolkit across the stack.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Education and professional development.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Selected credentials' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Lead Software Engineer · SAHA Care' })).toBeInTheDocument();
  });

  it('renders the unified learning page with four paths and inline course material', async () => {
    render(await LearnPage());

    expect(learningPaths).toHaveLength(4);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Learn to understand the system, not just use the tools.',
    );
    expect(screen.getByRole('heading', { name: 'AI engineering' })).toBeInTheDocument();
    expect(screen.getByText(/Developers building LLM-powered features/i)).toBeInTheDocument();
    expect(screen.getByText(/Explain the components and boundaries of an LLM application/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View AI Engineering Foundations outline/i })).toHaveAttribute(
      'href',
      '/courses/ai-engineering-foundations',
    );
    expect(screen.getByText(/4 modules · 2 available lessons · 6 coming soon/i)).toBeInTheDocument();
    expect(screen.getByText('Available courses')).toBeInTheDocument();
    expect(screen.getByText('Courses in development')).toBeInTheDocument();
    expect(screen.getByText('Coming soon lessons')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Browse resources/i })).toHaveAttribute(
      'href',
      '/resources',
    );
  });

  it('presents the blog as the home for engineering notes', async () => {
    render(await BlogPage());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Notes from designing, building and improving real systems.',
    );
    expect(screen.getByRole('heading', { name: 'Architecture breakdowns' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Build notes' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Experiments and evaluation' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Production engineering' })).toBeInTheDocument();
    expect(screen.getAllByText(/article drafts prepared for editorial review/i)).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: /Read article/i })).toHaveLength(3);
    expect(screen.getAllByText(/Draft for review/i).length).toBeGreaterThanOrEqual(3);
  });


  it('keeps lesson sidebar cards at their natural content height', async () => {
    const page = await LessonPage({
      params: Promise.resolve({
        slug: 'ai-engineering-foundations',
        lessonSlug: 'llm-application-landscape',
      }),
    });
    render(page);

    const sidebar = screen.getByRole('heading', { name: 'Course progress' }).closest('aside');
    expect(sidebar).toHaveClass('lesson-sidebar', 'self-start');
    expect(screen.getByRole('heading', { name: 'Course progress' }).closest('.brand-card')).toBeInTheDocument();
  });

  it('provides working direct contact channels', () => {
    render(<ContactPage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Let’s talk about thoughtful engineering.',
    );
    expect(screen.getByRole('link', { name: /muhammedmurshidpp0@gmail.com/i })).toHaveAttribute(
      'href',
      'mailto:muhammedmurshidpp0@gmail.com',
    );
    expect(screen.getByRole('link', { name: 'Explore GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/murshi-xd',
    );
  });

  it('renders a useful branded not-found page', () => {
    render(<NotFound />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'This page isn’t part of the system.',
    );
    expect(screen.getByRole('link', { name: /Go home/i })).toHaveAttribute('href', '/');
  });

  it('exposes only canonical routes and published content in the sitemap', async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain('https://murshi.dev/');
    expect(urls).toContain('https://murshi.dev/learn');
    expect(urls).toContain('https://murshi.dev/blog');
    expect(urls).toContain('https://murshi.dev/projects');
    for (const project of getCaseStudyProjects()) {
      expect(urls).toContain('https://murshi.dev/projects/' + project.slug);
    }
    expect(urls).not.toContain('https://murshi.dev/projects/energy-efficient-neural-networks');
    expect(urls).not.toContain('https://murshi.dev/courses');
    expect(urls).not.toContain('https://murshi.dev/notes');
    expect(urls).not.toContain('https://murshi.dev/about');
    expect(urls).not.toContain('https://murshi.dev/courses/ai-engineering-foundations');
    expect(urls).toContain('https://murshi.dev/courses/ai-engineering-foundations/lessons/llm-application-landscape');
    expect(urls).toContain('https://murshi.dev/courses/ai-engineering-foundations/lessons/context-and-structured-outputs');
    expect(urls).not.toContain('https://murshi.dev/courses/ai-engineering-foundations/lessons/embeddings-and-semantic-search');

    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://murshi.dev/sitemap.xml',
    });
  });

  it('lists curated resources with safe external-link attributes', async () => {
    render(await ResourcesPage());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Start with the source.');
    expect(screen.getByRole('link', { name: /React documentation/i })).toHaveAttribute(
      'href',
      'https://react.dev/learn',
    );
    expect(screen.getByRole('link', { name: /React documentation/i })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
  });

  it('validates the in-development course outline and published lesson availability', async () => {
    const course = getCourseBySlug('ai-engineering-foundations');

    expect(getCourses()).toHaveLength(2);
    expect(getCourses().find((item) => item.slug === 'production-ready-llm-systems')?.status).toBe('in-development');
    expect(course?.status).toBe('in-development');
    expect(course?.modules).toHaveLength(4);
    expect(course?.modules.flatMap((module) => module.lessons)).toHaveLength(8);
    expect(course?.modules[0].lessons.map((lesson) => lesson.status)).toEqual(['published', 'published']);
    expect(course?.modules.flatMap((module) => module.lessons).filter((lesson) => lesson.status === 'draft')).toHaveLength(6);

    const page = await CourseDetailPage({
      params: Promise.resolve({ slug: 'ai-engineering-foundations' }),
    });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'AI Engineering Foundations',
    );
    expect(screen.getByText(/Lessons marked Available can be opened now/i)).toBeInTheDocument();
    expect(screen.getAllByText('Available')).toHaveLength(2);
    expect(screen.getAllByText('Coming soon')).toHaveLength(6);
    expect(screen.getByText('The LLM application landscape')).toBeInTheDocument();
    expect(screen.getByText('Course preview').closest('.brand-card')).toHaveClass('course-preview-card');
  });
});
