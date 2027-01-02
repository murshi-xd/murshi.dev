import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ProjectDetailPage from '@/app/projects/[slug]/page';
import ProjectsPage from '@/app/projects/page';
import { Projects as HomeProjects } from '@/components/home/Projects';
import { CaseStudy } from '@/components/projects/CaseStudy';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectCover } from '@/components/projects/ProjectCover';
import {
  getCaseStudyProjects,
  getProjects,
  projectCardText,
  type Project,
} from '@/content/projects';

afterEach(cleanup);

function renderStudy(slug: string) {
  return ProjectDetailPage({ params: Promise.resolve({ slug }) }).then((page) => render(page));
}

describe('project pictures', () => {
  it('draws a picture of its own for every project', () => {
    const descriptions = getProjects().map((project) => {
      const { unmount } = render(<ProjectCover project={project} />);
      const description = screen.getByRole('img').getAttribute('aria-label') ?? '';
      unmount();

      expect(description).toMatch(/^Diagram: [A-Z].+\.$/);
      expect(description).not.toBe(`Diagram: ${project.tags.join(', ')}`);
      return description;
    });

    expect(new Set(descriptions).size).toBe(getProjects().length);
  });

  it('falls back to the technologies for a project without a picture', () => {
    render(<ProjectCover project={{ slug: 'not-drawn-yet', tags: ['Python', 'SQL'] }} />);

    const picture = screen.getByRole('img', { name: 'Diagram: Python, SQL' });
    expect(within(picture).getByText('Python')).toBeInTheDocument();
    expect(within(picture).getByText('SQL')).toBeInTheDocument();
  });

  it('draws at most four technologies, and fewer when long words would not fit', () => {
    const drawn = (tags: string[]) => {
      const { container, unmount } = render(<ProjectCover project={{ slug: 'none', tags }} />);
      const words = [...container.querySelectorAll('text')].map((node) => node.textContent);
      const edges = [...container.querySelectorAll('rect')].map((rect) => {
        const x = Number(rect.getAttribute('x') ?? 0);
        return [x, x + Number(rect.getAttribute('width'))];
      });
      unmount();
      return { words, edges };
    };

    const five = drawn(['SQL', 'Tableau', 'Excel', 'Business Intelligence', 'dbt']);
    expect(five.words).toEqual(['SQL', 'Tableau', 'Excel', 'Business Intelligence']);

    const long = drawn([
      'Retrieval-Augmented Generation',
      'Business Intelligence',
      'Feature Engineering',
      'Computer Vision',
    ]);
    expect(long.words).toEqual(['Retrieval-Augmented Generation', 'Business Intelligence']);

    for (const [left, right] of [...five.edges, ...long.edges]) {
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(960);
    }
  });

  it('shows no number that the project itself does not state', () => {
    for (const project of getProjects()) {
      const { container, unmount } = render(<ProjectCover project={project} />);
      const words = [...container.querySelectorAll('text')].map((node) => node.textContent ?? '');
      const description = screen.getByRole('img').getAttribute('aria-label') ?? '';
      unmount();

      expect(words.length).toBeGreaterThan(0);

      const stated = JSON.stringify(project);
      for (const phrase of [...words, description]) {
        for (const token of phrase.match(/[^\s·,()]*[\d%][^\s·,()]*/g) ?? []) {
          expect(stated, `${project.slug} shows “${token}”`).toContain(
            token.replace(/[.;:]+$/, ''),
          );
        }
      }
    }
  });
});

describe('project cards', () => {
  const plain: Project = {
    slug: 'plain-project',
    title: 'Plain project',
    summary: 'A project with no case study and no repository.',
    tags: ['Python'],
  };

  it('is a picture, a title, a line and one link', () => {
    for (const project of getProjects()) {
      const { container, unmount } = render(<ProjectCard project={project} />);
      const { title, text } = projectCardText(project);
      const link = project.caseStudy
        ? 'Read case study'
        : project.repositoryUrl
          ? 'View repository'
          : (project.website?.label ?? '');

      expect(screen.getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
      expect(screen.queryAllByRole('link')).toHaveLength(link ? 1 : 0);
      // Nothing else: no tags, badge or note about the kind of work.
      const words = container.querySelector('article > div:last-child')?.textContent?.trim();
      expect(words).toBe(`${title}${text}${link ? `${link} ` : ''}`.trim());
      unmount();
    }
  });

  it('has its own short title and line for every project, each short enough for two lines', () => {
    for (const project of getProjects()) {
      const { title, text } = projectCardText(project);
      expect(text, project.slug).not.toBe(project.summary);
      // The research question is given in full, as its author worded it.
      const limit = project.slug === 'geometry-aware-retrieval' ? 90 : 60;
      expect(title.length, title).toBeLessThanOrEqual(limit);
      expect(text.length, text).toBeLessThanOrEqual(100);
    }
  });

  it('shows the project’s own title and summary when it has no card text', () => {
    render(<ProjectCard project={plain} heading="h2" />);

    expect(screen.getByRole('heading', { level: 2, name: plain.title })).toBeInTheDocument();
    expect(screen.getByText(plain.summary)).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('links a project without a case study straight to its code, in a new tab', () => {
    const repositoryUrl = 'https://github.com/murshi-xd/plain-project';
    render(<ProjectCard project={{ ...plain, repositoryUrl }} />);

    const link = screen.getByRole('link', { name: 'View repository' });
    expect(link).toHaveAttribute('href', repositoryUrl);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('lists every project on the Projects page as a second-level heading with its picture', async () => {
    render(await ProjectsPage());

    expect(screen.getAllByRole('img', { name: /^Diagram: / })).toHaveLength(getProjects().length);
    for (const project of getProjects()) {
      expect(
        screen.getByRole('heading', { level: 2, name: projectCardText(project).title }),
      ).toBeInTheDocument();
    }
    // Nothing else on the page is a section of its own: the projects are the whole list.
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(getProjects().length);
  });

  it('previews three projects on the homepage as the same cards', () => {
    const previewed = getProjects().slice(0, 3);
    render(<HomeProjects projects={previewed} />);

    expect(screen.getAllByRole('img', { name: /^Diagram: / })).toHaveLength(3);
    for (const project of previewed) {
      expect(
        screen.getByRole('heading', { level: 3, name: projectCardText(project).title }),
      ).toBeInTheDocument();
    }
  });
});

describe('case study pages', () => {
  it('opens every study with its own picture, before any section of the study', async () => {
    for (const project of getCaseStudyProjects()) {
      const alone = render(<ProjectCover project={project} />);
      const description = screen.getByRole('img').getAttribute('aria-label') ?? '';
      alone.unmount();

      const { unmount } = await renderStudy(project.slug);
      const opening = screen.getByRole('heading', {
        level: 1,
        name: projectCardText(project).title,
      });
      const picture = within(opening.closest('article') as HTMLElement).getByRole('img', {
        name: description,
      });
      const firstSection = screen.getByRole('heading', { name: 'What needed to be solved?' });

      expect(
        picture.compareDocumentPosition(firstSection) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      unmount();
    }
  });

  it('keeps every part of the study as its own heading', async () => {
    await renderStudy('trip-duration-prediction');

    for (const name of [
      'What needed to be solved?',
      'What the project brings together',
      'How the work was structured.',
      'The main building blocks.',
      'What the available project artefacts support.',
      'The takeaway',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    expect(
      screen.getByRole('heading', { level: 3, name: 'Scope and limitations' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: 'Back to all projects' })).toHaveAttribute(
      'href',
      '/projects',
    );
  });

  it('ends every study by offering the next two, never the one being read', async () => {
    const studies = getCaseStudyProjects();

    for (const [index, study] of studies.entries()) {
      const { unmount } = await renderStudy(study.slug);
      const more = screen
        .getByRole('heading', { level: 2, name: 'More projects' })
        .closest('section');
      expect(more).not.toBeNull();

      const offered = within(more as HTMLElement)
        .getAllByRole('link', { name: 'Read case study' })
        .map((link) => link.getAttribute('href'));
      unmount();

      expect(offered).toEqual(
        [1, 2].map((step) => `/projects/${studies[(index + step) % studies.length].slug}`),
      );
      expect(offered).not.toContain(`/projects/${study.slug}`);
    }
  });

  it('leaves the closing row out when there is no other study, and shows one when there is one', () => {
    const [first, second] = getCaseStudyProjects();
    const project = { ...first, caseStudy: first.caseStudy! };

    const alone = render(<CaseStudy project={project} others={[]} />);
    expect(screen.queryByRole('heading', { name: 'More projects' })).not.toBeInTheDocument();
    alone.unmount();

    render(<CaseStudy project={project} others={[second]} />);
    const more = screen.getByRole('heading', { name: 'More projects' }).closest('section');
    expect(within(more as HTMLElement).getAllByRole('article')).toHaveLength(1);
  });

  it('keeps the approach and the system design as lists', async () => {
    await renderStudy('fittalk');
    const study = getCaseStudyProjects().find((project) => project.slug === 'fittalk')!.caseStudy!;

    const approach = screen.getByRole('heading', { name: study.approach[0].title }).closest('ol');
    const design = screen.getByRole('heading', { name: study.architecture[0].layer }).closest('ol');

    expect(approach).toHaveAttribute('role', 'list');
    expect(within(approach as HTMLElement).getAllByRole('listitem')).toHaveLength(
      study.approach.length,
    );
    expect(design).toHaveAttribute('role', 'list');
    expect(within(design as HTMLElement).getAllByRole('listitem')).toHaveLength(
      study.architecture.length,
    );
  });

  it('opens source links in a new tab without handing over the opener', async () => {
    await renderStudy('fittalk');

    const links = screen.getAllByRole('link', { name: 'View source code' });
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link).toHaveAttribute('href', 'https://github.com/murshi-xd/FitTalk');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
