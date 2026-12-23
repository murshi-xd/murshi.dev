import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AboutPage from '@/app/about/page';
import ContactPage from '@/app/contact/page';
import ResourcesPage from '@/app/resources/page';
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
});
