import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ProjectsPage from '@/app/projects/page';
import { getProjects } from '@/content/projects';

afterEach(cleanup);

describe('ProjectsPage', () => {
  it('renders all selected projects from the validated content model', () => {
    expect(getProjects()).toHaveLength(7);

    render(<ProjectsPage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Engineering ideas, made tangible.',
    );
    expect(screen.getByRole('heading', { name: 'Image Classification & Energy-Efficient Neural Networks' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Trip Duration Prediction' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'AutoML Studio' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'FitTalk — Conversational AI Assistant' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Image Classification with Transfer Learning' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'NYC Taxi Data Analysis' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pizza Sales Analytics' })).toBeInTheDocument();
  });

  it('preserves repository links and protects new-tab navigation', () => {
    render(<ProjectsPage />);

    const repositoryLinks = screen.getAllByRole('link', { name: /View repository/i });
    const tripLink = repositoryLinks.find((link) =>
      link.getAttribute('href')?.includes('NYC-taxi-eda-and-trip-duration-prediction'),
    );
    const autoMlLink = repositoryLinks.find((link) =>
      link.getAttribute('href')?.endsWith('/AutoML'),
    );

    expect(tripLink).toBeDefined();
    expect(tripLink).toHaveAttribute(
      'href',
      'https://github.com/murshi-xd/NYC-taxi-eda-and-trip-duration-prediction',
    );
    expect(tripLink).toHaveAttribute('target', '_blank');
    expect(tripLink).toHaveAttribute('rel', 'noopener noreferrer');

    expect(autoMlLink).toBeDefined();
    expect(autoMlLink).toHaveAttribute('href', 'https://github.com/murshi-xd/AutoML');
  });

  it('keeps the original portfolio available for background details', () => {
    render(<ProjectsPage />);

    expect(screen.getByRole('link', { name: /View original portfolio/i })).toHaveAttribute(
      'href',
      '/portfolio/index.html',
    );
  });
});
