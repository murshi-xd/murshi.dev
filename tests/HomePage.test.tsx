import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import HomePage from '@/app/page';

afterEach(cleanup);

describe('HomePage', () => {
  it('renders the platform message and primary navigation', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Think like an engineer\.\s*Build with AI\./,
    );
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('href', '/courses');
    expect(screen.getByRole('link', { name: 'Engineering notes' })).toHaveAttribute('href', '/notes');
    const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }));
    expect(navigation.getByRole('link', { name: 'Resources' })).toHaveAttribute('href', '/resources');
    expect(navigation.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(navigation.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
  });

  it('exposes the learning and projects pathways', () => {
    render(<HomePage />);

    expect(screen.getAllByRole('link', { name: /Explore learning/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'View projects' })).toHaveAttribute('href', '/projects');
  });
});
