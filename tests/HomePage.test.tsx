import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import HomePage from '@/app/page';

afterEach(cleanup);

describe('HomePage', () => {
  it('introduces Muhammed and his engineering work before the platform', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Building intelligent systems for the real world.',
    );
    expect(screen.getByText(/I’m Muhammed Murshid/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Software, data and applied AI.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Professional journey' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Engineering is more than writing code.' })).toBeInTheDocument();
  });

  it('previews all four learning paths on the homepage', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { name: 'Build understanding. Then build systems.' })).toBeInTheDocument();
    for (const title of [
      'AI engineering',
      'System design & architecture',
      'AI-assisted development',
      'Cloud & production engineering',
    ]) {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole('link', { name: 'View all learning paths' })).toHaveAttribute('href', '/learn');
  });

  it('keeps the primary navigation focused on the intended destinations', () => {
    render(<HomePage />);

    const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }));
    expect(navigation.getByRole('link', { name: 'Learn' })).toHaveAttribute('href', '/learn');
    expect(navigation.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
    expect(navigation.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
    expect(navigation.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/#about');
    expect(navigation.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/#contact');

    expect(navigation.queryByRole('link', { name: 'Courses' })).not.toBeInTheDocument();
    expect(navigation.queryByRole('link', { name: 'Engineering notes' })).not.toBeInTheDocument();
    expect(navigation.queryByRole('link', { name: 'Resources' })).not.toBeInTheDocument();
  });

  it('links to the projects and learning sections from the hero', () => {
    render(<HomePage />);

    expect(screen.getByRole('link', { name: 'Explore my work' })).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: 'Explore learning paths' })).toHaveAttribute('href', '/learn');
  });
});
