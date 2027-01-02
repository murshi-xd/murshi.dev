'use client';

import { useEffect } from 'react';

/** How long a chapter has to be on screen before it counts as read. */
export const READ_SECONDS = 5;
/** How far the reader has to scroll, unless the whole chapter already fits the screen. */
const READ_SCROLL = 200;

/**
 * Tells the site that a chapter was read: it stayed on screen for a while and the reader
 * scrolled into it. A background tab, a quick bounce or an accidental click does not count.
 * It stores nothing in the browser.
 */
export function CountChapterView({ course, lesson }: { course: string; lesson: string }) {
  useEffect(() => {
    if (navigator.webdriver) return;
    let seconds = 0;
    let scrolled = document.documentElement.scrollHeight <= window.innerHeight + READ_SCROLL;
    const onScroll = () => {
      if (window.scrollY >= READ_SCROLL) scrolled = true;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      seconds += 1;
      if (seconds < READ_SECONDS || !scrolled) return;
      stop();
      void fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course, lesson }),
        keepalive: true,
      }).catch(() => {});
    }, 1000);

    function stop() {
      window.clearInterval(timer);
      window.removeEventListener('scroll', onScroll);
    }
    return stop;
  }, [course, lesson]);

  return null;
}
