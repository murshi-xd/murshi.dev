'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import styles from './about.module.css';

export type JourneyEntry = {
  title: string;
  /** The employer, school or issuer, on its own line under the title. */
  place?: string;
  /** When it happened: beside the title on a wide screen, under it on a narrow one. */
  when: string;
  /** Points about it, one to a bullet. */
  lines: string[];
  url?: string;
};

type Kind = 'work' | 'studies' | 'certificates';
type Filter = 'all' | Kind;

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'work', label: 'Work' },
  { id: 'studies', label: 'Studies' },
  { id: 'certificates', label: 'Certificates' },
];

type Props = { work: JourneyEntry[]; studies: JourneyEntry[]; certificates: JourneyEntry[] };

function Entries({ entries }: { entries: JourneyEntry[] }) {
  return (
    <ol className={styles.entries}>
      {entries.map((entry) => (
        <li key={entry.title + entry.when} className={styles.entry}>
          <span className={styles.entryNode} aria-hidden="true" />
          <div className={styles.entryBody}>
            <div className={styles.entryHead}>
              <h4 className={styles.entryTitle}>
                {entry.url ? (
                  <a href={entry.url} target="_blank" rel="noopener noreferrer">
                    {entry.title} <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ) : (
                  entry.title
                )}
              </h4>
              <p className={styles.entryWhen}>{entry.when}</p>
            </div>
            {entry.place ? <p className={styles.entryPlace}>{entry.place}</p> : null}
            {entry.lines.length > 0 ? (
              <ul className={styles.entryLines}>
                {entry.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** How many jobs a phone shows before “Show all”. The stylesheet hides the rest. */
const shortCount = 3;

/**
 * Work, studies and certificates as one timeline, with a filter to narrow it. On a phone it starts
 * with the latest jobs; the button, or choosing a filter, shows the rest.
 */
export function Journey({ work, studies, certificates }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const short = filter === 'all' && !expanded;
  const shows = (kind: Kind) => filter === 'all' || filter === kind;

  const showAll = () => {
    setExpanded(true);
    // The button goes away, so focus moves to the first thing it revealed.
    const revealed =
      container.current?.querySelectorAll<HTMLElement>('ol > li')[
        Math.min(shortCount, work.length)
      ];
    if (!revealed) return;
    revealed.tabIndex = -1;
    requestAnimationFrame(() => revealed.focus({ preventScroll: true }));
  };

  return (
    <div ref={container} className={styles.journey} data-short={short || undefined}>
      <div className={styles.filters} role="group" aria-label="Filter the journey">
        {filters.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>

      <div className={styles.chapter} hidden={!shows('work')}>
        <h3>Professional journey</h3>
        <Entries entries={work} />
      </div>

      <div id="education" className={styles.chapter} hidden={!shows('studies')}>
        <h3>Academic background</h3>
        <Entries entries={studies} />
      </div>

      <div className={styles.chapter} hidden={!shows('certificates')}>
        <h3>Selected credentials</h3>
        <Entries entries={certificates} />
      </div>

      {short ? (
        <button
          type="button"
          className={`brand-button brand-button--secondary ${styles.showAll}`}
          onClick={showAll}
        >
          Show all
        </button>
      ) : null}
    </div>
  );
}
