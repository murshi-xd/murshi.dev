import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SourceList } from '@/components/shared/SourceList';
import { canEmbed } from '@/lib/embeddable-sources';

const sources = [
  { title: 'Computer', url: 'https://en.wikipedia.org/wiki/Computer', publisher: 'Wikipedia' },
  {
    title: 'OpenTelemetry docs',
    url: 'https://opentelemetry.io/docs/',
    publisher: 'OpenTelemetry',
  },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('reference list', () => {
  it('keeps every reference a real link that can open in a new tab', () => {
    render(<SourceList sources={sources} />);
    const link = screen.getByRole('link', { name: 'Computer' });
    expect(link).toHaveAttribute('href', sources[0].url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
  });

  it('opens a reference in a panel on the page, and closes it again', () => {
    vi.useFakeTimers();
    render(<SourceList sources={sources} />);
    const link = screen.getByRole('link', { name: 'Computer' });
    fireEvent.click(link);

    const panel = screen.getByRole('dialog', { hidden: true });
    expect(within(panel).getByRole('heading', { name: 'Computer', hidden: true })).toBeVisible();
    // The outside page is fetched once the panel has slid in.
    expect(panel.querySelector('iframe')).toBeNull();
    act(() => void vi.runAllTimers());
    const frame = panel.querySelector('iframe');
    expect(frame).toHaveAttribute('src', sources[0].url);
    expect(frame).toHaveAttribute('sandbox');
    expect(frame).toHaveAttribute('title', 'Computer, from Wikipedia');
    expect(document.documentElement.style.overflow).toBe('hidden');

    fireEvent.click(within(panel).getByRole('button', { name: 'Close', hidden: true }));
    act(() => void vi.runAllTimers());
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('');
    expect(link).toHaveFocus();
  });

  it('says what the reader will find at a reference', () => {
    render(<SourceList sources={[{ ...sources[0], note: 'A longer history of computers.' }]} />);
    expect(screen.getByText('A longer history of computers.')).toBeInTheDocument();
  });

  it('leaves a modified click to the browser', () => {
    render(<SourceList sources={sources} />);
    fireEvent.click(screen.getByRole('link', { name: 'Computer' }), { metaKey: true });
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
  });

  it('offers a new tab for a site that refuses to be framed', () => {
    render(<SourceList sources={sources} />);
    fireEvent.click(screen.getByRole('link', { name: 'OpenTelemetry docs' }));
    const panel = screen.getByRole('dialog', { hidden: true });
    expect(panel.querySelector('iframe')).toBeNull();
    expect(panel).toHaveTextContent('does not allow its pages to be shown inside another site');
    expect(
      within(panel).getByRole('link', { name: 'Open in a new tab', hidden: true }),
    ).toHaveAttribute('href', sources[1].url);
  });

  it('frames only listed sites over https', () => {
    expect(canEmbed('https://en.wikipedia.org/wiki/Computer')).toBe(true);
    expect(canEmbed('http://en.wikipedia.org/wiki/Computer')).toBe(false);
    expect(canEmbed('https://en.wikipedia.org.example.com/')).toBe(false);
    expect(canEmbed('https://opentelemetry.io/docs/')).toBe(false);
    expect(canEmbed('not a url')).toBe(false);
  });
});
