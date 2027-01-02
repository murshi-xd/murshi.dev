import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { readChange } from '@/components/home/Impact';
import { Journey } from '@/components/about/Journey';
import { SectionHead } from '@/components/shared/SectionHead';

afterEach(cleanup);

const journey = {
  work: [{ title: 'Engineer · Example Co', when: 'Jan 2025 — Present', lines: ['Built things.'] }],
  studies: [{ title: 'MSc Example', when: 'Sep 2023 — Sep 2024', lines: ['Example University'] }],
  certificates: [
    {
      title: 'Example Certificate',
      when: 'Issued 2025',
      lines: ['Issuer'],
      url: 'https://example.com/c',
    },
  ],
};

describe('the journey', () => {
  it('shows work, studies and certificates together to begin with', () => {
    render(<Journey {...journey} />);

    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Professional journey' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Engineer · Example Co' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Academic background' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Selected credentials' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Example Certificate/ })).toHaveAttribute(
      'href',
      'https://example.com/c',
    );
  });

  it('narrows to work only', () => {
    render(<Journey {...journey} />);
    fireEvent.click(screen.getByRole('button', { name: 'Work' }));

    expect(screen.getByRole('button', { name: 'Work' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Professional journey' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Academic background' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Selected credentials' })).not.toBeInTheDocument();
    expect(screen.queryByText('MSc Example')).not.toBeVisible();
  });

  it('gives studies and certificates a heading each, so the two tabs differ', () => {
    render(<Journey {...journey} />);
    const shown = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);

    fireEvent.click(screen.getByRole('button', { name: 'Studies' }));
    expect(shown()).toEqual(['Academic background']);
    expect(screen.getByRole('heading', { level: 4, name: 'MSc Example' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Certificates' }));
    expect(shown()).toEqual(['Selected credentials']);
    expect(screen.getByText('MSc Example')).not.toBeVisible();
  });
});

describe('the journey on a phone', () => {
  const jobs = Array.from({ length: 5 }, (_, index) => ({
    title: `Job ${index + 1}`,
    when: `20${20 - index}`,
    lines: [],
  }));

  it('starts short, and “Show all” opens it and moves focus to the first thing revealed', async () => {
    const { container } = render(<Journey {...journey} work={jobs} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-short');

    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));

    expect(root).not.toHaveAttribute('data-short');
    expect(screen.queryByRole('button', { name: 'Show all' })).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Job 4' }).closest('li')).toHaveFocus(),
    );
  });

  it('shows everything of a kind once that kind is chosen', () => {
    const { container } = render(<Journey {...journey} work={jobs} />);

    fireEvent.click(screen.getByRole('button', { name: 'Work' }));

    expect(container.firstElementChild).not.toHaveAttribute('data-short');
    expect(screen.queryByRole('button', { name: 'Show all' })).not.toBeInTheDocument();
  });
});

describe('the flowing lines', () => {
  it('is beside a heading only where one is asked for', () => {
    const { container, rerender } = render(<SectionHead title="Within a page" />);
    expect(container.querySelector('svg')).toBeNull();

    rerender(<SectionHead heading="h1" title="Opening a page" motif={0} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
});

describe('impact bars', () => {
  it('reads the before, the after and what is left from a written result', () => {
    expect(
      readChange(
        '42% smaller Docker image',
        'Reduced image size from 3.43 GB to approximately 2 GB.',
      ),
    ).toEqual({ before: '3.43 GB', after: 'approximately 2 GB', remaining: 58 });
  });

  it('draws no bars when a result is not written as a percentage with a from and a to', () => {
    expect(
      readChange('Faster builds', 'Reduced build time from 17 minutes to 4 minutes.'),
    ).toBeNull();
    expect(readChange('80% faster warm builds', 'Builds are much quicker now.')).toBeNull();
    expect(readChange('120% more throughput', 'Went from 10 to 22 requests.')).toBeNull();
  });
});
