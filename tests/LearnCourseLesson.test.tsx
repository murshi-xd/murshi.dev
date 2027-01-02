import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CourseDetailPage from '@/app/courses/[slug]/page';
import LearnPage from '@/app/learn/page';
import { CurriculumExplorer } from '@/components/courses/CurriculumExplorer';
import { LessonView } from '@/components/learning/LessonView';
import type { Course } from '@/content/courses';
import { learningPaths } from '@/content/learning-paths';
import type { Lesson } from '@/content/lessons';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe('the Learn page', () => {
  it('draws each path as one link that carries its wording and its key areas as stops', async () => {
    render(await LearnPage());

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Four paths. One engineering mindset.' }),
    ).toBeInTheDocument();

    for (const path of learningPaths) {
      // The path is the link itself, so another page can send a reader straight to it.
      const link = document.getElementById(path.slug);
      if (!link) throw new Error(`No path with the id ${path.slug}`);
      expect(link.tagName).toBe('A');
      expect(link).toHaveAttribute('href', `/courses/${path.courseSlugs[0]}`);

      const inPath = within(link);
      expect(inPath.getByRole('heading', { level: 3, name: path.title })).toBeInTheDocument();
      expect(inPath.getByText(path.level)).toBeInTheDocument();
      expect(inPath.getByText(path.description)).toBeInTheDocument();
      expect(inPath.getByText('Key areas')).toBeInTheDocument();
      expect(inPath.getByRole('list')).toHaveAttribute('role', 'list');
      expect(inPath.getAllByRole('listitem').map((item) => item.textContent)).toEqual(path.topics);
      // Not marked as ready to read while the course is still being written.
      expect(inPath.getByText('In development')).not.toHaveAttribute('data-state');
      expect(inPath.getByText('Explore course')).toBeInTheDocument();
    }
  });

  it('keeps the wording around the paths', async () => {
    render(await LearnPage());

    for (const words of [
      'Build the mental models behind modern software. Choose a programme to explore its curriculum, engineering decisions and practical work.',
      'Start with the area closest to the systems you want to build. Open a path to explore its full curriculum.',
    ]) {
      expect(screen.getByText(words)).toBeInTheDocument();
    }
  });

  it('ends with the paths', async () => {
    render(await LearnPage());

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toHaveLength(1);
    expect(screen.queryByText('Keep learning')).not.toBeInTheDocument();
  });
});

const course: Course = {
  slug: 'roadmap-test',
  title: 'Roadmap Test',
  description: 'A small outline used to test the course roadmap.',
  level: 'Foundational',
  status: 'in-development',
  outcomes: [],
  modules: [],
  phases: [
    {
      slug: 'foundations',
      title: 'Foundations',
      summary: '',
      sequenceOrder: 1,
      modules: [
        {
          slug: 'computer-basics',
          title: 'Computer basics',
          summary: '',
          sequenceOrder: 1,
          lessons: [
            {
              slug: 'what-is-a-computer',
              title: 'What is a computer?',
              summary: '',
              status: 'planned',
            },
            {
              slug: 'variables',
              title: 'Variables and data types',
              summary: '',
              status: 'published',
            },
            { slug: 'cpu-and-memory', title: 'CPU and memory', summary: '', status: 'draft' },
          ],
        },
        {
          slug: 'programming-basics',
          title: 'Programming basics',
          summary: '',
          sequenceOrder: 2,
          lessons: [],
        },
      ],
    },
    {
      slug: 'distributed-systems',
      title: 'Distributed systems',
      summary: '',
      sequenceOrder: 2,
      modules: [
        {
          slug: 'queues',
          title: 'Queues and messaging',
          summary: '',
          sequenceOrder: 1,
          lessons: [
            {
              slug: 'delivery',
              title: 'Message delivery guarantees',
              summary: '',
              status: 'planned',
            },
            { slug: 'ordering', title: 'Message ordering', summary: '', status: 'planned' },
          ],
        },
      ],
    },
    { slug: 'capstone', title: 'Capstone', summary: '', sequenceOrder: 3, modules: [] },
  ],
};

function stop(slug: string) {
  const element = document.getElementById(`phase-${slug}`);
  if (!element) throw new Error(`No stop for ${slug}`);
  return element;
}

describe('the course roadmap', () => {
  it('lists the phases in order as stops, and every jump link lands on one', () => {
    render(<CurriculumExplorer course={course} />);

    const stops = course.phases.map((phase) => stop(phase.slug));
    expect(stops.map((element) => element.tagName)).toEqual(['LI', 'LI', 'LI']);
    expect(stops[0].parentElement?.tagName).toBe('OL');
    expect(stops[0].parentElement).toHaveAttribute('role', 'list');
    expect(Array.from(stops[0].parentElement?.children ?? []).map((element) => element.id)).toEqual(
      course.phases.map((phase) => `phase-${phase.slug}`),
    );
    expect(
      screen.getByText('Choose a phase, then expand a module to explore its chapters.'),
    ).toBeInTheDocument();

    const links = within(
      screen.getByRole('navigation', { name: 'Curriculum phase navigation' }),
    ).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      course.phases.map((phase) => `#phase-${phase.slug}`),
    );
    expect(links.map((link) => link.textContent)).toEqual([
      '01Foundations',
      '02Distributed systems',
      '03Capstone',
    ]);
    // One list of phases to jump with, not a second one above the outline.
    expect(screen.getAllByRole('navigation')).toHaveLength(1);
    expect(screen.getByText('Jump to phase')).toBeInTheDocument();
  });

  it('lights the open stop, on the route and in the jump list, and follows each toggle', () => {
    render(<CurriculumExplorer course={course} />);
    const rail = within(screen.getByRole('navigation', { name: 'Curriculum phase navigation' }));
    const railLink = (name: RegExp) => rail.getByRole('link', { name });

    expect(stop('foundations')).toHaveAttribute('data-open', 'true');
    expect(stop('distributed-systems')).toHaveAttribute('data-open', 'false');
    expect(railLink(/Foundations/)).toHaveAttribute('data-open', 'true');
    expect(railLink(/Distributed systems/)).toHaveAttribute('data-open', 'false');

    fireEvent.click(screen.getByRole('button', { name: /distributed systems/i }));
    expect(stop('distributed-systems')).toHaveAttribute('data-open', 'true');
    expect(railLink(/Distributed systems/)).toHaveAttribute('data-open', 'true');

    fireEvent.click(screen.getByRole('button', { name: /foundations/i }));
    expect(stop('foundations')).toHaveAttribute('data-open', 'false');
    expect(railLink(/Foundations/)).toHaveAttribute('data-open', 'false');
  });

  it('lights a module only while it is open', () => {
    render(<CurriculumExplorer course={course} />);
    const moduleOf = (name: RegExp) => screen.getByRole('button', { name }).closest('li');

    expect(stop('foundations').querySelector('ol')).toHaveAttribute('role', 'list');
    expect(moduleOf(/computer basics/i)).toHaveAttribute('data-open', 'false');

    fireEvent.click(screen.getByRole('button', { name: /computer basics/i }));
    expect(moduleOf(/computer basics/i)).toHaveAttribute('data-open', 'true');
    expect(moduleOf(/programming basics/i)).toHaveAttribute('data-open', 'false');
  });

  it('opens and lights whatever a search finds', () => {
    render(<CurriculumExplorer course={course} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the curriculum' }), {
      target: { value: 'ordering' },
    });

    expect(document.getElementById('phase-foundations')).toBeNull();
    expect(stop('distributed-systems')).toHaveAttribute('data-open', 'true');
    const rail = within(screen.getByRole('navigation', { name: 'Curriculum phase navigation' }));
    expect(rail.getByRole('link', { name: /Distributed systems/ })).toHaveAttribute(
      'data-open',
      'true',
    );
    expect(screen.getByText('Message ordering')).toBeInTheDocument();
    expect(screen.queryByText('Message delivery guarantees')).toBeNull();
  });

  it('previews a closed phase with one small stop for each of its modules', () => {
    render(<CurriculumExplorer course={course} />);
    // The preview sits inside the phase's own button, beside its counts.
    const previewOf = (slug: string) =>
      within(stop(slug)).getAllByRole('button')[0].querySelector('span[aria-hidden="true"]');

    // Open: the modules themselves are on show, so there is no preview.
    expect(previewOf('foundations')).toBeNull();
    expect(within(stop('foundations')).getAllByRole('heading', { level: 4 })).toHaveLength(2);

    // Closed: one mark for its single module (it has two chapters), and no module headings yet.
    expect(previewOf('distributed-systems')?.children).toHaveLength(1);
    expect(within(stop('distributed-systems')).queryByRole('heading', { level: 4 })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /foundations/i }));
    expect(previewOf('foundations')?.children).toHaveLength(2);

    // A phase with no modules has nothing to preview.
    expect(previewOf('capstone')).toBeNull();
  });

  it('links a chapter only once its lesson can be read, and says which is which', () => {
    render(<CurriculumExplorer course={course} />);
    fireEvent.click(screen.getByRole('button', { name: /computer basics/i }));

    const ready = screen.getByRole('link', { name: 'Variables and data types' });
    expect(ready).toHaveAttribute('href', '/courses/roadmap-test/lessons/variables');
    expect(ready.closest('li')).toHaveAttribute('data-available', 'true');
    expect(ready.closest('li')).toHaveTextContent('Lesson available');

    // Planned and drafted chapters are both still to come.
    for (const title of ['What is a computer?', 'CPU and memory']) {
      const row = screen.getByText(title).closest('li');
      expect(screen.queryByRole('link', { name: title })).toBeNull();
      expect(row).toHaveAttribute('data-available', 'false');
      expect(row).toHaveTextContent('Lesson content not yet available');
    }
    expect(ready.closest('ol')).toHaveAttribute('role', 'list');
  });

  it('says so when a module or a phase has nothing mapped yet', () => {
    render(<CurriculumExplorer course={course} />);

    fireEvent.click(screen.getByRole('button', { name: /programming basics/i }));
    expect(
      screen.getByText('Chapter outlines will be added as this module is developed.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /capstone/i }));
    expect(
      screen.getByText(
        'Only the phase roadmap is mapped so far. Modules and chapters will be added as this course develops.',
      ),
    ).toBeInTheDocument();
  });

  it('says so above the route when only the phases are mapped', () => {
    render(
      <CurriculumExplorer
        course={{ ...course, phases: course.phases.filter((phase) => phase.modules.length === 0) }}
      />,
    );

    expect(
      screen.getByText(
        'The phase roadmap is available. Module and chapter outlines will be added as this programme develops.',
      ),
    ).toBeInTheDocument();
  });
});

describe('the course page opening', () => {
  it('keeps the way back, the status and the description, with no label above the title', async () => {
    const { container } = render(
      await CourseDetailPage({ params: Promise.resolve({ slug: 'ai-engineering' }) }),
    );

    expect(screen.getByRole('link', { name: 'All courses' })).toHaveAttribute('href', '/courses');
    expect(screen.queryByText('Absolute beginner to expert')).not.toBeInTheDocument();
    expect(screen.getByText('In development')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByText(
        'Build from computer science and data foundations to machine learning, deep learning, LLM applications, retrieval, agents and production AI systems.',
      ),
    ).toBeInTheDocument();

    // The picture beside the title is the one other pages use, and is decoration only.
    const opening = screen.getByRole('heading', { level: 1 }).closest('header');
    expect(opening?.querySelector('svg[viewBox="0 0 420 168"]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(container.querySelectorAll('[id^="phase-"]').length).toBeGreaterThan(1);
  });
});

const lesson: Lesson = {
  courseSlug: 'roadmap-test',
  moduleSlug: 'computer-basics',
  slug: 'variables',
  title: 'Variables and data types',
  summary: 'Name a value, and know what kind of value it is.',
  status: 'published',
  durationMinutes: 12,
  outcomes: ['Explain what a variable is.', 'Choose a suitable data type.'],
  blocks: [
    { type: 'lead', text: 'A program remembers things by naming them.' },
    { type: 'heading', level: 'h2', text: 'Naming a value' },
    { type: 'paragraph', text: 'A variable is a name that refers to a value.' },
    { type: 'heading', level: 'h3', text: 'Common types' },
    { type: 'list', style: 'unordered', items: ['Numbers', 'Text'] },
    { type: 'list', style: 'ordered', items: ['Choose a name', 'Assign a value'] },
    { type: 'callout', tone: 'warning', title: 'Watch the type', text: 'Text is not a number.' },
    { type: 'callout', tone: 'info', title: 'Good names help', text: 'Say what the value means.' },
  ],
  sources: [
    { title: 'Python tutorial', publisher: 'Python documentation', url: 'https://example.com/py' },
  ],
};

const lessonCourse = { slug: 'roadmap-test', title: 'Roadmap Test' };

describe('the lesson page', () => {
  it('opens with the way back to its course, how long it takes, with no label saying it can be read', () => {
    render(<LessonView course={lessonCourse} lesson={lesson} />);

    expect(screen.getByRole('link', { name: 'Roadmap Test' })).toHaveAttribute(
      'href',
      '/courses/roadmap-test',
    );
    expect(screen.queryByText('Available')).toBeNull();
    expect(screen.queryByText(/\d reads?$/)).toBeNull();
    expect(screen.getByText('12 min read')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Variables and data types');
    expect(screen.getByText(lesson.summary)).toBeInTheDocument();
    expect(screen.queryByText(/Teaching revision preview/)).toBeNull();
    expect(screen.queryByText(/being prepared/)).toBeNull();
  });

  it('shows how many reads the chapter has had', () => {
    render(<LessonView course={lessonCourse} lesson={lesson} views={1204} />);
    expect(screen.getByText('1,204 reads')).toBeInTheDocument();
  });

  it('says when a lesson is still being prepared', () => {
    render(<LessonView course={lessonCourse} lesson={{ ...lesson, status: 'draft' }} />);

    expect(screen.getByText('Coming soon')).not.toHaveAttribute('data-state');
    expect(screen.queryByText('Available')).toBeNull();
    expect(
      screen.getByText('This lesson is being prepared and will be available soon.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Teaching revision preview/)).toBeNull();
  });

  it('says when a published lesson is shown as a revision under review', () => {
    render(<LessonView course={lessonCourse} lesson={lesson} reviewPreview />);

    expect(
      screen.getByText(
        'Teaching revision preview · not yet applied to the published Supabase lesson',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/being prepared/)).toBeNull();
  });

  it('lays the lesson out as text blocks inside one article', () => {
    render(<LessonView course={lessonCourse} lesson={lesson} />);
    const article = within(screen.getByRole('article', { name: 'Lesson content' }));

    expect(article.getByText('A program remembers things by naming them.')).toBeInTheDocument();
    expect(article.getByText('A variable is a name that refers to a value.')).toBeInTheDocument();
    expect(article.getByRole('heading', { level: 2, name: 'Naming a value' })).toBeInTheDocument();
    expect(article.getByRole('heading', { level: 3, name: 'Common types' })).toBeInTheDocument();

    const [unordered, ordered] = article
      .getAllByRole('list')
      .filter(
        (list) => list.textContent?.includes('Numbers') || list.textContent?.includes('Choose'),
      );
    expect(unordered.tagName).toBe('UL');
    expect(ordered.tagName).toBe('OL');
    // Their markers are drawn in CSS, so the role is what keeps them lists in Safari.
    expect(unordered).toHaveAttribute('role', 'list');
    expect(ordered).toHaveAttribute('role', 'list');
    expect(
      within(ordered)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Choose a name', 'Assign a value']);

    expect(
      article.getByRole('heading', { level: 3, name: 'Watch the type' }).parentElement,
    ).toHaveAttribute('data-tone', 'warning');
    expect(
      article.getByRole('heading', { level: 3, name: 'Good names help' }).parentElement,
    ).toHaveAttribute('data-tone', 'info');
    expect(article.getByText('Text is not a number.')).toBeInTheDocument();
    expect(article.getByText('Say what the value means.')).toBeInTheDocument();
  });

  it('shows a picture from the lesson library, with its caption and description', () => {
    const picture = {
      type: 'image' as const,
      assetPath: 'figures/request-path.png',
      alt: 'A request passing through four layers',
      caption: 'One request, four layers.',
      description: 'The request enters at the top and a response returns the same way.',
      width: 1200,
      height: 800,
    };
    const shownFrom = () => {
      const image = screen.getByRole('img', { name: picture.alt });
      return new URL(image.getAttribute('src') ?? '', 'http://localhost').searchParams.get('url');
    };

    const { unmount } = render(
      <LessonView course={lessonCourse} lesson={{ ...lesson, blocks: [picture] }} />,
    );
    expect(shownFrom()).toBe('/lesson-assets/figures/request-path.png');
    expect(screen.getByText(picture.caption)).toBeInTheDocument();
    expect(screen.getByText('Read image description')).toBeInTheDocument();
    expect(screen.getByText(picture.description)).toBeInTheDocument();
    unmount();

    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co/');
    render(<LessonView course={lessonCourse} lesson={{ ...lesson, blocks: [picture] }} />);
    expect(shownFrom()).toBe(
      'https://example.supabase.co/storage/v1/object/public/lesson-media/figures/request-path.png',
    );
  });

  it('keeps what the lesson covers and the course outline beside the text', () => {
    render(<LessonView course={lessonCourse} lesson={lesson} />);
    // Callouts are asides too, so find the side notes by their heading.
    const sideNotes = screen.getByRole('heading', { name: 'In this lesson' }).closest('aside');
    expect(sideNotes).not.toBeNull();
    const aside = within(sideNotes as HTMLElement);

    expect(aside.getByRole('heading', { level: 2, name: 'In this lesson' })).toBeInTheDocument();
    expect(aside.getByRole('list')).toHaveAttribute('role', 'list');
    expect(aside.getAllByRole('listitem').map((item) => item.textContent)).toEqual(lesson.outcomes);
    expect(aside.queryByRole('heading', { name: 'Course progress' })).not.toBeInTheDocument();
    expect(aside.getByRole('link', { name: 'View course outline' })).toHaveAttribute(
      'href',
      '/courses/roadmap-test',
    );
  });

  it('opens each reference in a new tab and names its publisher', () => {
    render(<LessonView course={lessonCourse} lesson={lesson} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'References and further reading' }),
    ).toBeInTheDocument();
    const reference = screen.getByRole('link', { name: 'Python tutorial' });
    expect(reference).toHaveAttribute('href', 'https://example.com/py');
    expect(reference).toHaveAttribute('target', '_blank');
    expect(reference).toHaveAttribute('rel', 'noopener noreferrer');
    expect(reference.closest('ul')).toHaveAttribute('role', 'list');
    expect(screen.getByText('Python documentation')).toBeInTheDocument();
  });

  it('offers the neighbouring lessons only where there are some', () => {
    const { unmount } = render(
      <LessonView
        course={lessonCourse}
        lesson={lesson}
        previousLesson={{ slug: 'what-is-a-computer', title: 'What is a computer?' }}
        nextLesson={{ slug: 'functions', title: 'Functions' }}
      />,
    );
    const nav = within(screen.getByRole('navigation', { name: 'Lesson navigation' }));

    const previous = nav.getByRole('link', { name: 'Previous lesson: What is a computer?' });
    expect(previous).toHaveAttribute('href', '/courses/roadmap-test/lessons/what-is-a-computer');
    expect(previous).toHaveTextContent('Previous lesson:');
    expect(previous).toHaveTextContent('What is a computer?');
    const next = nav.getByRole('link', { name: 'Next lesson: Functions' });
    expect(next).toHaveAttribute('href', '/courses/roadmap-test/lessons/functions');
    expect(next).toHaveTextContent('Next lesson:');
    expect(next).toHaveTextContent('Functions');
    unmount();

    render(<LessonView course={lessonCourse} lesson={lesson} />);
    expect(
      within(screen.getByRole('navigation', { name: 'Lesson navigation' })).queryAllByRole('link'),
    ).toHaveLength(0);
  });

  it('offers only the lesson after the first, and only the lesson before the last', () => {
    const links = () =>
      within(screen.getByRole('navigation', { name: 'Lesson navigation' }))
        .getAllByRole('link')
        .map((link) => link.getAttribute('aria-label'));

    const first = render(
      <LessonView
        course={lessonCourse}
        lesson={lesson}
        nextLesson={{ slug: 'functions', title: 'Functions' }}
      />,
    );
    expect(links()).toEqual(['Next lesson: Functions']);
    first.unmount();

    render(
      <LessonView
        course={lessonCourse}
        lesson={lesson}
        previousLesson={{ slug: 'what-is-a-computer', title: 'What is a computer?' }}
      />,
    );
    expect(links()).toEqual(['Previous lesson: What is a computer?']);
  });
});
