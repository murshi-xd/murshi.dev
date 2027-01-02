import { Reveal } from '@/components/shared/Reveal';
import type { Profile } from '@/content/profile';
import { ImpactStory } from './ImpactStory';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import styles from './home.module.css';

/**
 * Reads "42% smaller …" and "… from 3.43 GB to approximately 2 GB." into a before-and-after
 * pair of bars. Returns nothing when a result isn't written that way, and the bars are left out.
 */
export function readChange(headline: string, detail: string) {
  const percent = Number.parseFloat(headline);
  const range = detail.match(/from (.+?) to (.+?)\.?$/);
  if (!headline.trim().split(' ')[0].endsWith('%') || !Number.isFinite(percent) || !range)
    return null;
  if (percent <= 0 || percent >= 100) return null;
  return { before: range[1], after: range[2], remaining: 100 - percent };
}

export function Impact({ impact }: { impact: Profile['impact'] }) {
  return (
    <section id="impact" className={`${page.section} ${styles.impactSection}`}>
      <div className={page.inner}>
        <Reveal>
          <SectionHead title="Engineering with measurable impact.">
            {' '}
            What I build and look after in my professional work, across AI, software and cloud.{' '}
          </SectionHead>
        </Reveal>

        <ul className={styles.impact}>
          {impact.map((item, index) => {
            const [figure, ...rest] = item.headline.split(' ');
            const change = readChange(item.headline, item.detail);
            return (
              <li key={item.headline}>
                <Reveal delay={index * 80}>
                  <p className={styles.figure}>{figure}</p>
                  <h3 className={styles.impactName}>{rest.join(' ')}</h3>
                  {change ? (
                    <div className={styles.bars} aria-hidden="true">
                      <span className={styles.bar} />
                      <span>{change.before}</span>
                      <span
                        className={styles.bar}
                        data-after
                        style={{ width: `${change.remaining}%` }}
                      />
                      <span>{change.after}</span>
                    </div>
                  ) : null}
                  <p className={styles.impactDetail}>{item.detail}</p>
                  {item.story ? <ImpactStory headline={item.headline} story={item.story} /> : null}
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
