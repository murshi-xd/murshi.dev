import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CurriculumExplorer } from '@/components/courses/CurriculumExplorer';
import type { Course } from '@/content/courses';

afterEach(cleanup);

const course: Course = {
  slug: 'curriculum-explorer-test',
  title: 'Curriculum Explorer Test',
  description: 'A small outline used to test curriculum navigation.',
  level: 'Foundational',
  status: 'in-development',
  outcomes: [],
  updatedAt: '2026-12-30T00:00:00.000Z',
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
            { slug: 'what-is-a-computer', title: 'What is a computer?', summary: '', status: 'planned' },
            { slug: 'cpu-and-memory', title: 'CPU and memory', summary: '', status: 'planned' },
          ],
        },
        {
          slug: 'programming-basics',
          title: 'Programming basics',
          summary: '',
          sequenceOrder: 2,
          lessons: [
            { slug: 'variables', title: 'Variables and data types', summary: '', status: 'published' },
          ],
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
            { slug: 'message-delivery', title: 'Message delivery guarantees', summary: '', status: 'planned' },
          ],
        },
      ],
    },
  ],
  modules: [],
  supportingItems: [
    {
      kind: 'appendix',
      title: 'Programme checklist',
      text: 'Review the full programme before completion.',
      sequenceOrder: 1,
    },
  ],
};

describe('CurriculumExplorer', () => {
  it('summarises the programme structure and distinguishes planned from available lessons', () => {
    render(<CurriculumExplorer course={course} />);

    expect(screen.getByText('Phases').parentElement?.parentElement).toHaveTextContent('2');
    expect(screen.getByText('Modules').parentElement?.parentElement).toHaveTextContent('3');
    expect(screen.getByText('Chapters').parentElement?.parentElement).toHaveTextContent('4');
    expect(screen.getByText('1 published lesson')).toBeInTheDocument();
    expect(screen.getByText('3 planned chapters')).toBeInTheDocument();
  });

  it('filters chapter titles and expands matching phases', () => {
    render(<CurriculumExplorer course={course} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the curriculum' }), {
      target: { value: 'delivery guarantees' },
    });

    expect(screen.getAllByText('Distributed systems').length).toBeGreaterThan(0);
    expect(screen.getByText('Message delivery guarantees')).toBeInTheDocument();
    expect(screen.queryByText('Variables and data types')).not.toBeInTheDocument();
  });

  it('searches programme-wide appendices as well as chapter titles', () => {
    render(<CurriculumExplorer course={course} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the curriculum' }), {
      target: { value: 'programme checklist' },
    });

    expect(screen.getByText('Programme checklist')).toBeInTheDocument();
    expect(screen.queryByText('Variables and data types')).not.toBeInTheDocument();
  });

  it('filters available lessons without exposing planned chapter rows', () => {
    render(<CurriculumExplorer course={course} />);

    fireEvent.change(screen.getByRole('combobox', { name: 'Filter chapters' }), {
      target: { value: 'available' },
    });

    expect(screen.getByText('Variables and data types')).toBeInTheDocument();
    expect(screen.queryByText('What is a computer?')).not.toBeInTheDocument();
  });

  it('expands and collapses the phase and module outline', () => {
    render(<CurriculumExplorer course={course} />);

    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(screen.getByRole('button', { name: /computer basics/i })).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(screen.getByRole('button', { name: /foundations/i })).toHaveAttribute('aria-expanded', 'false');
  });
});
