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
      sourceLabel: 'System Design Phase 1 · original source label',
      summary: '',
      sequenceOrder: 1,
      modules: [
        {
          slug: 'computer-basics',
          title: 'Computer basics',
          sourceLabel: 'Module 01 · original source label',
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
  it('keeps the course introduction concise and avoids duplicate global metrics', () => {
    render(<CurriculumExplorer course={course} />);

    expect(screen.getByRole('heading', { name: 'Course curriculum' })).toBeInTheDocument();
    expect(screen.getByText('2 modules · 3 chapters')).toBeInTheDocument();
    expect(screen.queryByText('684 planned chapters')).not.toBeInTheDocument();
    expect(screen.queryByText(/Outline preserved from the programme source/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Showing .* phases/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Projects, references & assessments' })).not.toBeInTheDocument();
    expect(screen.queryByText('Appendices')).not.toBeInTheDocument();
  });

  it('keeps internal source locators out of the learner-facing outline', () => {
    render(<CurriculumExplorer course={course} />);

    expect(screen.queryByText('System Design Phase 1 · original source label')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /computer basics/i }));
    expect(screen.queryByText('Module 01 · original source label')).not.toBeInTheDocument();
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

  it('does not display or search programme-wide appendices', () => {
    render(<CurriculumExplorer course={course} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the curriculum' }), {
      target: { value: 'programme checklist' },
    });

    expect(screen.queryByText('Programme checklist')).not.toBeInTheDocument();
    expect(screen.getByText('No matching curriculum items')).toBeInTheDocument();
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
