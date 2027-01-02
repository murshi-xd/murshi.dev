import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CourseOutlineButton } from '@/components/learning/CourseOutlineButton';

const course = { slug: 'ai-engineering', title: 'AI Engineering' };
const groups = [
  {
    title: 'Understanding computers',
    lessons: [
      { slug: 'one', title: 'What is a computer?' },
      { slug: 'two', title: 'Hardware and software' },
    ],
  },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const open = () => {
  render(<CourseOutlineButton course={course} groups={groups} current="two" />);
  const link = screen.getByRole('link', { name: 'View course outline' });
  fireEvent.click(link);
  return link;
};

describe('course outline panel', () => {
  it('stays a real link to the course page', () => {
    render(<CourseOutlineButton course={course} groups={groups} current="two" />);
    const link = screen.getByRole('link', { name: 'View course outline' });
    expect(link).toHaveAttribute('href', '/courses/ai-engineering');
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
  });

  it('opens from the left with every chapter, marking the one being read', () => {
    open();
    const panel = screen.getByRole('dialog', { hidden: true });
    expect(panel).toHaveAttribute('data-side', 'left');
    const current = within(panel).getByRole('link', {
      name: 'Hardware and software',
      hidden: true,
    });
    expect(current).toHaveAttribute('href', '/courses/ai-engineering/lessons/two');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(
      within(panel).getByRole('link', { name: 'What is a computer?', hidden: true }),
    ).not.toHaveAttribute('aria-current');
  });

  it('closes, frees the page and returns focus to the button', () => {
    vi.useFakeTimers();
    const link = open();
    expect(document.documentElement.style.overflow).toBe('hidden');
    fireEvent.click(screen.getByRole('button', { name: 'Close', hidden: true }));
    act(() => void vi.runAllTimers());
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('');
    expect(link).toHaveFocus();
  });
});
