import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Reveal } from '@/components/shared/Reveal';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import type { Profile } from '@/content/profile';
import styles from './home.module.css';

/** A short introduction that leads to the About page. */
export function About({ profile }: { profile: Profile }) {
  const [current] = profile.experience;

  return (
    <section id="about" className={page.section}>
      <div className={page.inner}>
        <Reveal>
          <SectionHead title="Software, data and applied AI.">
            My work sits at the intersection of software engineering, applied data science and
            product delivery.
          </SectionHead>
        </Reveal>

        <Reveal className={styles.about}>
          <div>
            <p className={styles.aboutText}>
              I work across applied AI, backend and full-stack engineering, data and cloud delivery.
              I’m particularly interested in how intelligent systems can support real healthcare
              workflows while keeping permissions, human oversight and reliability at the centre.
            </p>
            <Link
              href="/about"
              className={`brand-button brand-button--secondary ${styles.aboutMore}`}
            >
              More about me <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {current ? (
            <div className={styles.aboutNow}>
              <p>What I do now</p>
              <h3>{current.role}</h3>
              <p>{current.organisation}</p>
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
