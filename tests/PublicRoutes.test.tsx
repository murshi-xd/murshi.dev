import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AboutPage from '@/app/about/page';
import ContactPage from '@/app/contact/page';
import ResourcesPage from '@/app/resources/page';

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
