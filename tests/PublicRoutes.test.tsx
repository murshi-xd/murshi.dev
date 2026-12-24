import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AboutPage from '@/app/about/page';
import ContactPage from '@/app/contact/page';
import CourseDetailPage from '@/app/courses/[slug]/page';
import ResourcesPage from '@/app/resources/page';
import { getCourseBySlug, getCourses } from '@/content/courses';
import NotFound from '@/app/not-found';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';

afterEach(cleanup);

describe('public information pages', () => {
  it('explains the author background and engineering principles', () => {
    render(<AboutPage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Engineering is how I turn complex ideas into useful systems.',
    );
    expect(screen.getByRole('heading', { name: 'Academic background' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Experience across product and operations.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Technologies and practices.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Engineering with measurable impact.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Featured certifications' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Professional memberships' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Lead Software Engineer · SAHA Care' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /AWS Cloud Practitioner Certification/i })).toHaveAttribute(
      'href',
      'https://www.credly.com/badges/ca0c0afa-188e-458f-945b-3de94e109d71/public_url',
    );
    expect(screen.getByRole('link', { name: /Explore projects/i })).toHaveAttribute(
      'href',
      '/projects',
    );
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

  it('exposes the public sitemap and crawler rules', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain('https://murshi.dev/');
    expect(urls).toContain('https://murshi.dev/resources');
    expect(urls).toContain('https://murshi.dev/contact');

    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://murshi.dev/sitemap.xml',
    });
  });

  it('lists official resources with safe external-link attributes', () => {
    render(<ResourcesPage />);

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

  it('validates planned course content and renders an outline preview', async () => {
    const course = getCourseBySlug('ai-engineering-foundations');

    expect(getCourses()).toHaveLength(1);
    expect(course?.status).toBe('in-development');
    expect(course?.modules).toHaveLength(4);

    const page = await CourseDetailPage({
      params: Promise.resolve({ slug: 'ai-engineering-foundations' }),
    });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'AI Engineering Foundations',
    );
    expect(
      screen.getByText(/Draft lesson previews are available for review; no lessons are published and enrolment is not available yet/i),
    ).toBeInTheDocument();
    expect(screen.getByText('The LLM application landscape')).toBeInTheDocument();
  });
});
