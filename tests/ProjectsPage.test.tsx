import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ProjectsPage from '@/app/projects/page';
import { getCaseStudyProjects, getProjects } from '@/content/projects';

afterEach(cleanup);

describe('ProjectsPage', () => {
  it('renders all selected projects from the validated content model', async () => {
    expect(getProjects()).toHaveLength(7);

    render(await ProjectsPage());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Engineering ideas, made tangible.');
    expect(screen.getByRole('heading', { name: 'Image Classification & Energy-Efficient Neural Networks' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Trip Duration Prediction' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'AutoML Studio' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'FitTalk — Conversational AI Assistant' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Image Classification with Transfer Learning' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'NYC Taxi Data Analysis' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pizza Sales Analytics' })).toBeInTheDocument();
  });

  it('offers case-study pages only for projects with structured detail', async () => {
    expect(getCaseStudyProjects().map((project) => project.slug)).toEqual([
      'trip-duration-prediction',
      'automl-studio',
      'fittalk',
      'pizza-sales-analytics',
    ]);

    render(await ProjectsPage());

    const links = screen.getAllByRole('link', { name: 'Read case study' });
    expect(links).toHaveLength(4);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/projects/trip-duration-prediction',
      '/projects/automl-studio',
      '/projects/fittalk',
      '/projects/pizza-sales-analytics',
    ]);
  });

  it('preserves repository links and protects new-tab navigation', async () => {
    render(await ProjectsPage());

    const repositoryLinks = screen.getAllByRole('link', { name: /View repository/i });
    const tripLink = repositoryLinks.find((link) =>
      link.getAttribute('href')?.includes('NYC-taxi-eda-and-trip-duration-prediction'),
    );
    const autoMlLink = repositoryLinks.find((link) =>
      link.getAttribute('href')?.endsWith('/AutoML'),
    );

    expect(tripLink).toBeDefined();
    expect(tripLink).toHaveAttribute('target', '_blank');
    expect(tripLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(autoMlLink).toHaveAttribute('href', 'https://github.com/murshi-xd/AutoML');
  });

  it('keeps the original portfolio available for background details', async () => {
    render(await ProjectsPage());
    expect(screen.getByRole('link', { name: /View original portfolio/i })).toHaveAttribute('href', '/portfolio/index.html');
  });
});
