import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ProjectsPage from '@/app/projects/page';
import { getCaseStudyProjects, getProjects, projectCardText } from '@/content/projects';

afterEach(cleanup);

describe('ProjectsPage', () => {
  it('renders all selected projects from the validated content model', async () => {
    expect(getProjects()).toHaveLength(15);

    render(await ProjectsPage());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Engineering ideas, made tangible.');
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(
      getProjects().map((project) => projectCardText(project).title),
    );
  });

  it('offers case-study pages only for projects with structured detail', async () => {
    expect(getCaseStudyProjects().map((project) => project.slug)).toEqual([
      'saha-care',
      'ai-agent-platform',
      'mercantile',
      'speech-to-text-evaluation',
      'multilingual-knowledge-search',
      'cloud-releases-as-code',
      'geometry-aware-retrieval',
      'trip-duration-prediction',
      'automl-studio',
      'fittalk',
      'hotel-booking-cancellations',
      'sculpt-pilates-club',
      'pearl-and-oud',
      'energy-efficient-neural-networks',
      'image-classification-transfer-learning',
    ]);

    render(await ProjectsPage());

    const links = screen.getAllByRole('link', { name: 'Read case study' });
    expect(links).toHaveLength(15);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/projects/saha-care',
      '/projects/ai-agent-platform',
      '/projects/mercantile',
      '/projects/speech-to-text-evaluation',
      '/projects/multilingual-knowledge-search',
      '/projects/cloud-releases-as-code',
      '/projects/geometry-aware-retrieval',
      '/projects/trip-duration-prediction',
      '/projects/automl-studio',
      '/projects/fittalk',
      '/projects/hotel-booking-cancellations',
      '/projects/sculpt-pilates-club',
      '/projects/pearl-and-oud',
      '/projects/energy-efficient-neural-networks',
      '/projects/image-classification-transfer-learning',
    ]);
  });

  it('does not send visitors to the old portfolio page', async () => {
    render(await ProjectsPage());

    expect(screen.queryByRole('link', { name: /original portfolio/i })).not.toBeInTheDocument();
    for (const link of screen.getAllByRole('link')) {
      expect(link.getAttribute('href')).not.toMatch(/^\/portfolio\//);
    }
    expect(screen.queryByText(/original portfolio/i)).not.toBeInTheDocument();
  });
});
