'use client';

import { PanelRightOpen } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import type { Profile } from '@/content/profile';
import page from '@/components/shared/page.module.css';
import { SlidePanel } from '@/components/shared/SlidePanel';
import styles from './home.module.css';

type Props = {
  headline: string;
  story: NonNullable<Profile['impact'][number]['story']>;
};

/** Opens a panel that explains how one result was reached: the problem, the steps, the skills. */
export function ImpactStory({ headline, story }: Props) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closed = useCallback(() => setOpen(false), []);
  const [figure, ...rest] = headline.split(' ');

  return (
    <>
      <button
        ref={opener}
        type="button"
        className={`${page.moreLink} ${styles.storyOpen}`}
        aria-haspopup="dialog"
        aria-label={`How I did it: ${headline}`}
        onClick={() => setOpen(true)}
      >
        How I did it <PanelRightOpen size={16} aria-hidden="true" />
      </button>

      {open ? (
        <SlidePanel title="How I did it" onClose={closed} returnFocus={opener}>
          {() => (
            // The panel can be taller than the screen, so the keyboard must be able to scroll it.
            <div className={styles.story} tabIndex={0} role="region" aria-label={headline}>
              <p className={styles.storyFigure}>{figure}</p>
              <p className={styles.storyName}>{rest.join(' ')}</p>

              <h3>The problem</h3>
              <p>{story.problem}</p>

              <h3>What I did</h3>
              <ol role="list">
                {story.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>

              {story.includes ? (
                <>
                  <h3>What it includes</h3>
                  <ul role="list" className={styles.storyIncludes}>
                    {story.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              ) : null}

              <h3>Skills I used</h3>
              <ul role="list" className={styles.storySkills}>
                {story.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>

              <h3>The result</h3>
              <p>{story.result}</p>
            </div>
          )}
        </SlidePanel>
      ) : null}
    </>
  );
}
