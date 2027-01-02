import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CountChapterView, READ_SECONDS } from '@/components/learning/CountChapterView';

const send = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));

function scrollTo(y: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
  fireEvent.scroll(window);
}

const wait = (seconds: number) => vi.advanceTimersByTime(seconds * 1000);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', send);
  // A chapter much taller than the screen.
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: 5000,
  });
  scrollTo(0);
});

afterEach(() => {
  cleanup();
  send.mockClear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const open = () => render(<CountChapterView course="c" lesson="one" />);

describe('counting a read', () => {
  it('counts once, after the chapter has been read for a while', () => {
    open();
    scrollTo(600);
    wait(READ_SECONDS - 1);
    expect(send).not.toHaveBeenCalled();
    wait(60);
    expect(send).toHaveBeenCalledOnce();
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({ course: 'c', lesson: 'one' });
  });

  it('does not count a chapter nobody scrolls', () => {
    open();
    wait(60);
    expect(send).not.toHaveBeenCalled();
  });

  it('does not count time in a background tab', () => {
    const hidden = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    open();
    scrollTo(600);
    wait(60);
    expect(send).not.toHaveBeenCalled();
    hidden.mockRestore();
  });

  it('does not count a reader who leaves early', () => {
    const page = open();
    scrollTo(600);
    wait(READ_SECONDS - 1);
    page.unmount();
    wait(60);
    expect(send).not.toHaveBeenCalled();
  });
});
