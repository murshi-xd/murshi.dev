'use client';

import { X } from 'lucide-react';
import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import styles from './slide-panel.module.css';

/** How long the panel takes to slide away, matched in slide-panel.module.css. */
const LEAVE_MS = 420;
/** How long it takes to slide in. */
const ARRIVE_MS = 460;

type Props = {
  /** The side it slides in from on a wide screen. On a phone it always rises from the bottom. */
  side?: 'left' | 'right';
  /** A small line above the title. */
  eyebrow?: string;
  title: string;
  /** Called once the panel has slid away, so the owner can stop rendering it. */
  onClose: () => void;
  /** Called once the panel has finished sliding in. */
  onArrived?: () => void;
  /** Where keyboard focus goes back to when the panel has gone. */
  returnFocus?: RefObject<HTMLElement | null>;
  /** The panel's content. It is handed `close` so a control inside can close the panel. */
  children: (close: () => void) => ReactNode;
};

/**
 * A panel that keeps the reader on the page: a sheet that rises from the bottom on a phone, and
 * a panel that slides in from one side on a wider screen. It opens and closes at the same easy
 * pace. Render it only while it is open.
 */
export function SlidePanel({
  side = 'right',
  eyebrow,
  title,
  onClose,
  onArrived,
  returnFocus,
  children,
}: Props) {
  const [leaving, setLeaving] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const arrived = useRef(onArrived);

  useEffect(() => {
    arrived.current = onArrived;
  }, [onArrived]);

  const close = useCallback(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return onClose();
    setLeaving(true);
    window.setTimeout(onClose, LEAVE_MS);
  }, [onClose]);

  useEffect(() => {
    const dialog = panel.current;
    if (!dialog) return;
    // A modal dialog holds keyboard focus inside the panel and closes on Escape.
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    // Hold the page still behind the panel. Where the scrollbar takes up room, keep that room
    // so the page does not jump sideways as the panel opens and closes.
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, padding: root.style.paddingRight };
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const arrive = window.setTimeout(() => arrived.current?.(), still ? 0 : ARRIVE_MS);
    const opener = returnFocus?.current;
    return () => {
      window.clearTimeout(arrive);
      root.style.overflow = before.overflow;
      root.style.paddingRight = before.padding;
      // Once the panel has gone, put the reader back on what they chose.
      opener?.focus();
    };
  }, [returnFocus]);

  return (
    <dialog
      ref={panel}
      className={styles.panel}
      data-side={side}
      data-leaving={leaving || undefined}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        // A click on the dimmed page behind the sheet closes it.
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className={styles.sheet}>
        <header className={styles.head}>
          <span className={styles.grip} aria-hidden="true" />
          <div className={styles.names}>
            {eyebrow ? <p className={styles.publisher}>{eyebrow}</p> : null}
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
          </div>
          <button type="button" className={styles.close} onClick={close} aria-label="Close">
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        {children(close)}
      </div>
    </dialog>
  );
}
