import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProjectDetailPage from '@/app/projects/[slug]/page';
import { getCaseStudyProjects, projectCardText, type Project } from '@/content/projects';

// The published list can be shorter than the local content, so the route is tested against
// a list this file controls.
const published = vi.hoisted(() => ({ studies: [] as Project[] }));

vi.mock('@/content/cms-readers', async (original) => ({
  ...(await original<typeof import('@/content/cms-readers')>()),
  loadPublicCaseStudyProjects: async () => published.studies,
}));

afterEach(cleanup);

async function renderStudy(slug: string) {
  render(await ProjectDetailPage({ params: Promise.resolve({ slug }) }));
}

describe('more projects, when few case studies are published', () => {
  it('leaves the row out when the study being read is the only one', async () => {
    published.studies = getCaseStudyProjects().slice(0, 1);
    await renderStudy(published.studies[0].slug);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      projectCardText(published.studies[0]).title,
    );
    expect(screen.queryByRole('heading', { name: 'More projects' })).not.toBeInTheDocument();
  });

  it('offers only the other study when two are published', async () => {
    published.studies = getCaseStudyProjects().slice(0, 2);
    const [reading, other] = published.studies;
    await renderStudy(reading.slug);

    const more = screen
      .getByRole('heading', { level: 2, name: 'More projects' })
      .closest('section');
    const offered = within(more as HTMLElement)
      .getAllByRole('link', { name: 'Read case study' })
      .map((link) => link.getAttribute('href'));

    expect(offered).toEqual([`/projects/${other.slug}`]);
  });
});
