import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import BlogPage from '@/app/blog/page';
import ContactPage from '@/app/contact/page';
import CookiesPage from '@/app/cookies/page';
import CourseDetailPage from '@/app/courses/[slug]/page';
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


  it('opens each learning path directly from the homepage card', async () => {
    render(await HomePage());

    const destinations = [
      ['AI Engineering', '/courses/ai-engineering'],
      ['System Design & Architecture', '/courses/system-design-architecture'],
      ['AI-Assisted Software Engineering', '/courses/ai-assisted-software-engineering'],
      ['Cloud & Production Engineering', '/courses/cloud-production-engineering'],
    ];

    for (const [label, href] of destinations) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).toHaveAttribute('href', href);
    }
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

  it('renders concise learning cards that link directly to each course', async () => {
    render(await LearnPage());

    expect(learningPaths).toHaveLength(4);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Learn to understand the system, not just use the tools.',
    );

    const destinations = [
      ['AI Engineering', '/courses/ai-engineering'],
      ['System Design & Architecture', '/courses/system-design-architecture'],
      ['AI-Assisted Software Engineering', '/courses/ai-assisted-software-engineering'],
      ['Cloud & Production Engineering', '/courses/cloud-production-engineering'],
    ];

    for (const [label, href] of destinations) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).toHaveAttribute('href', href);
    }

    expect(screen.queryByText(/planned chapters/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Who this path is for/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/What you will work towards/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Browse resources/i })).toHaveAttribute(
      'href',
      '/resources',
    );
  });


  it('uses consistent editorial naming for canonical learning paths and course outlines', () => {
    expect(learningPaths.map((path) => path.title)).toEqual([
      'AI Engineering',
      'System Design & Architecture',
      'AI-Assisted Software Engineering',
      'Cloud & Production Engineering',
    ]);
    expect(getCourseBySlug('system-design-architecture')?.phases.slice(9).map((phase) => phase.title)).toEqual([
      'System Design Interview Problems',
      'Senior-Level Interview Practice & Architectural Judgement',
      'Enterprise Architecture & Principal Engineering',
      'Cross-Cutting Topics & Mastery Tracking',
    ]);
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


  it('renders the new AI Engineering course as an in-development outline', async () => {
    const page = await CourseDetailPage({
      params: Promise.resolve({ slug: 'ai-engineering' }),
    });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI Engineering');
    expect(screen.getByRole('heading', { name: 'Course curriculum' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Computer and Programming Fundamentals' })).toBeInTheDocument();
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
    expect(urls).not.toContain('https://murshi.dev/courses/production-ready-llm-systems');
    expect(urls).not.toContain('https://murshi.dev/courses/ai-engineering');
    expect(urls).not.toContain('https://murshi.dev/courses/ai-engineering/lessons/llm-application-landscape');

    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe('https://murshi.dev/sitemap.xml');
    expect(robotsConfig.host).toBe('https://murshi.dev');
    expect(robotsConfig.rules).toEqual([
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-User',
          'PerplexityBot',
          'Applebot-Extended',
        ],
        allow: '/',
        disallow: ['/api/'],
      },
    ]);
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

  it('validates the four canonical course outlines and their phase counts', async () => {
    expect(getCourses()).toHaveLength(4);
    expect(getCourseBySlug('ai-engineering')?.status).toBe('in-development');
    expect(getCourseBySlug('ai-engineering')?.phases).toHaveLength(11);
    expect(getCourseBySlug('system-design-architecture')?.phases).toHaveLength(13);
    expect(getCourseBySlug('ai-assisted-software-engineering')?.phases).toHaveLength(15);
    expect(getCourseBySlug('cloud-production-engineering')?.phases).toHaveLength(5);

    const page = await CourseDetailPage({
      params: Promise.resolve({ slug: 'ai-engineering' }),
    });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI Engineering');
    expect(screen.getByRole('heading', { name: 'Course curriculum' })).toBeInTheDocument();
  });
});
