'use client';

import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { type MouseEvent, useCallback, useRef, useState } from 'react';
import { canEmbed } from '@/lib/embeddable-sources';
import { SlidePanel } from './SlidePanel';
import styles from './slide-panel.module.css';

export type Source = { title: string; url: string; publisher: string; note?: string };

/**
 * The references at the end of a chapter or article. Each says what the reader will find
 * there. Choosing one keeps the reader on the page: it opens in a panel that rises from the
 * bottom on a phone and slides in from the right on a wider screen. Each entry is still a real
 * link, so it opens in a new tab with a modified click, or when scripts are off.
 */
export function SourceList({ sources }: { sources: Source[] }) {
  const [open, setOpen] = useState<Source | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [settled, setSettled] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const closed = useCallback(() => setOpen(null), []);
  // The outside page is fetched only once the panel is in place, so its loading cannot make
  // the slide stutter.
  const arrived = useCallback(() => setSettled(true), []);

  const choose = (event: MouseEvent<HTMLAnchorElement>, source: Source) => {
    // Leave new-tab and new-window clicks to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    opener.current = event.currentTarget;
    setLoaded(false);
    setSettled(false);
    setOpen(source);
  };

  return (
    <>
      <ul role="list">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-haspopup="dialog"
              onClick={(event) => choose(event, source)}
            >
              {source.title} <ChevronRight size={16} aria-hidden="true" />
            </a>
            {source.note ? <p>{source.note}</p> : null}
            <p data-publisher="">{source.publisher}</p>
          </li>
        ))}
      </ul>

      {open ? (
        <SlidePanel
          key={open.url}
          eyebrow={open.publisher}
          title={open.title}
          onClose={closed}
          onArrived={arrived}
          returnFocus={opener}
        >
          {() => (
            <>
              {canEmbed(open.url) ? (
                <div className={styles.page}>
                  {loaded ? null : <p className={styles.waiting}>Loading the page…</p>}
                  {settled ? (
                    <iframe
                      src={open.url}
                      title={`${open.title}, from ${open.publisher}`}
                      className={styles.frame}
                      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                      referrerPolicy="no-referrer"
                      onLoad={() => setLoaded(true)}
                    />
                  ) : null}
                </div>
              ) : (
                <div className={styles.apart}>
                  <p>
                    {open.publisher} does not allow its pages to be shown inside another site, so
                    this one opens in a new tab. This chapter stays open here.
                  </p>
                </div>
              )}

              <footer className={styles.foot}>
                <a href={open.url} target="_blank" rel="noopener noreferrer" className={styles.out}>
                  Open in a new tab <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </footer>
            </>
          )}
        </SlidePanel>
      ) : null}
    </>
  );
}
