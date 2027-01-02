import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Impact } from '@/components/home/Impact';
import { profile, profileSchema } from '@/content/profile';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const [first] = profile.impact;

describe('how a result was reached', () => {
  it('offers a named button for every result that has a story', () => {
    render(<Impact impact={profile.impact} />);
    for (const item of profile.impact) {
      expect(screen.getByRole('button', { name: `How I did it: ${item.headline}` })).toBeVisible();
    }
  });

  it('opens with the problem, the steps, the skills and the result', () => {
    render(<Impact impact={[first]} />);
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^How I did it/ }));

    const panel = within(screen.getByRole('dialog', { hidden: true }));
    const story = first.story!;
    for (const text of [
      story.problem,
      ...story.steps,
      ...story.includes!,
      ...story.skills,
      story.result,
    ]) {
      expect(panel.getByText(text)).toBeInTheDocument();
    }
  });

  it('closes and puts the reader back on the button', () => {
    vi.useFakeTimers();
    render(<Impact impact={[first]} />);
    const button = screen.getByRole('button', { name: /^How I did it/ });
    fireEvent.click(button);
    fireEvent.click(screen.getByRole('button', { name: 'Close', hidden: true }));
    act(() => vi.runAllTimers());
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it('shows no button when a result has no story', () => {
    render(<Impact impact={[{ headline: '5 things', detail: 'Done.' }]} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps the stories when the profile is read from the database', () => {
    expect(profileSchema.parse(profile).impact).toEqual(profile.impact);
  });

  it('publishes no amounts of money, suppliers of speech services or colleagues', () => {
    const words = JSON.stringify(profile.impact);
    expect(words).not.toMatch(/[$£€]\s?\d/);
    expect(words).not.toMatch(/deepgram|aws transcribe|twilio|vapi|openrouter|pinecone/i);
  });
});
