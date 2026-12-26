import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import HomePage from '@/app/page';

afterEach(cleanup);

describe('HomePage', () => {
  it('publishes accurate Person structured data matching the public profile', () => {
    const { container } = render(<HomePage />);
    const script = container.querySelector('script[type="application/ld+json"]');

    expect(script).not.toBeNull();
    const person = JSON.parse(script?.textContent ?? '{}') as {
      '@type': string;
      name: string;
      jobTitle: string;
      url: string;
      sameAs: string[];
      alumniOf: Array<{ name: string }>;
    };

    expect(person['@type']).toBe('Person');
    expect(person.name).toBe('Muhammed Murshid');
    expect(person.jobTitle).toBe('Software Engineer');
    expect(person.url).toBe('https://murshi.dev');
    expect(person.sameAs).toContain('https://github.com/murshi-xd');
    expect(person.sameAs).toContain('https://linkedin.com/in/murshidpp');
    expect(person.alumniOf.map((school) => school.name)).toContain('University of Central Lancashire');
  });

  it('introduces Muhammed and his engineering work before the learning platform', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Muhammed Murshid.',
    );
    expect(within(screen.getByRole('main')).getByText('Think like an engineer. Build with AI.')).toBeInTheDocument();
    expect(screen.getByText(/Software engineer building intelligent systems/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Software, data and applied AI.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Professional journey' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Four layers of a dependable AI system' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Engineering is more than writing code.' })).toBeInTheDocument();
  });

  it('combines the platform explanation and four learning paths in one section', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { name: 'Engineering is more than writing code.' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Build understanding. Then build systems.' })).not.toBeInTheDocument();
    const learningSection = screen.getByRole('heading', { name: 'Engineering is more than writing code.' }).closest('section');
    expect(learningSection).not.toBeNull();
    const learningSectionQueries = within(learningSection as HTMLElement);
    for (const title of [
      'AI engineering',
      'System design & architecture',
      'AI-assisted development',
      'Cloud & production engineering',
    ]) {
      expect(learningSectionQueries.getByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Explore all learning paths' })).toHaveAttribute('href', '/learn');
  });

  it('keeps the primary navigation focused on the intended destinations', () => {
    render(<HomePage />);

    const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }));
    expect(navigation.getByRole('link', { name: 'Learn' })).toHaveAttribute('href', '/learn');
    expect(navigation.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
    expect(navigation.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
    expect(navigation.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/#about');
    expect(navigation.getByRole('link', { name: /Get in touch/i })).toHaveAttribute('href', '/#contact');

    expect(navigation.queryByRole('link', { name: 'Courses' })).not.toBeInTheDocument();
    expect(navigation.queryByRole('link', { name: 'Engineering notes' })).not.toBeInTheDocument();
    expect(navigation.queryByRole('link', { name: 'Resources' })).not.toBeInTheDocument();
  });

  it('links to the projects and learning sections from the hero', () => {
    render(<HomePage />);

    expect(screen.getByRole('link', { name: 'Explore my work' })).toHaveAttribute('href', '/projects');
    expect(screen.getAllByRole('link', { name: 'Read case study' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Explore learning paths' })).toHaveAttribute('href', '/learn');
    expect(screen.getByText('Areas I’m interested in')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Always learning. Always building.' })).toBeInTheDocument();
  });
});
