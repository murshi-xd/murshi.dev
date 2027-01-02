import { type ReactNode, useId } from 'react';
import { type Ribbon, sheetPaths } from './flow';
import styles from './page.module.css';

/** Three soft sheets, one above the other, that lie almost flat. */
const sheets: Ribbon[] = [
  { centre: 0.28, swing: 0.07, fan: 0.3, waves: 0.6, phase: 0 },
  { centre: 0.52, swing: 0.09, fan: 0.36, waves: 0.5, phase: 2 },
  { centre: 0.76, swing: 0.07, fan: 0.3, waves: 0.7, phase: 4 },
];

/** Where along their waves the sheets start; each page picks one, so no two openings match. */
const starts = [0.3, 2.1, 4, 5.2];

/**
 * The soft sheets of light beside a page's opening heading: the same drawing as the moving
 * background of the homepage, still, in the logo's blue and cyan.
 */
export function FlowMotif({ variant }: { variant: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const start = starts[variant % starts.length];
  return (
    <svg
      className={styles.motif}
      viewBox="0 0 420 168"
      preserveAspectRatio="xMaxYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-tint`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.45" stopColor="#2563eb" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      {sheets.map((sheet) => {
        const { layers, streak } = sheetPaths({ ...sheet, phase: sheet.phase + start }, 420, 168);
        return (
          <g key={sheet.centre}>
            {layers.map((layer) => (
              <path key={layer} d={layer} fill={`url(#${id}-tint)`} fillOpacity="0.22" />
            ))}
            <path d={streak} stroke="#c4e6ff" strokeWidth="1.5" strokeOpacity="0.5" />
          </g>
        );
      })}
    </svg>
  );
}

type Props = {
  title: string;
  /** `h1` when this opens a page, `h2` when it opens a section within one. */
  heading?: 'h1' | 'h2';
  /** Which arrangement of soft sheets to draw beside the heading; none unless given. For page openings only. */
  motif?: number;
  /** Buttons under the supporting line. */
  actions?: ReactNode;
  children?: ReactNode;
};

/** A large heading with one supporting line, and soft sheets of light where it opens a page. */
export function SectionHead({ title, heading: Heading = 'h2', motif, actions, children }: Props) {
  return (
    <header className={styles.head}>
      {motif === undefined ? null : <FlowMotif variant={motif} />}
      <Heading>{title}</Heading>
      {children ? <p className={styles.headText}>{children}</p> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}
