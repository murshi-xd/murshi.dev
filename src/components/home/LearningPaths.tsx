import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BrainCircuit, Cloud, Network, Workflow } from 'lucide-react';
import { Reveal } from '@/components/shared/Reveal';
import type { LearningPath } from '@/content/learning-paths';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import styles from './home.module.css';

const icons = { brain: BrainCircuit, network: Network, workflow: Workflow, cloud: Cloud };

export function LearningPaths({ paths }: { paths: LearningPath[] }) {
  return (
    <section id="learning-paths" className={page.section}>
      <div className={page.inner}>
        <Reveal>
          <SectionHead title="Engineering is more than writing code.">
            Murshi.dev is where I share practical explanations, learning paths and real engineering
            projects across AI, software architecture and production systems.
          </SectionHead>
        </Reveal>

        <div className={styles.paths}>
          {paths.map((path, index) => {
            const Icon = icons[path.icon];
            return (
              <Reveal key={path.slug} delay={(index % 2) * 80}>
                <Link
                  href={`/courses/${path.courseSlugs[0]}`}
                  className={styles.path}
                  data-tone={index % 4}
                >
                  <div className={styles.pathMap}>
                    <Icon className={styles.pathIcon} size={22} aria-hidden="true" />
                    <ul className={styles.route}>
                      {path.topics.map((topic, step) => (
                        <li key={topic} style={{ '--step': step } as React.CSSProperties}>
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={styles.pathText}>
                    <h3>{path.title}</h3>
                    <p className={styles.pathLevel}>{path.level}</p>
                    <p className={styles.pathAbout}>{path.description}</p>
                    <span className={`${page.moreLink} ${styles.pathMore}`}>
                      Explore course <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal className={styles.pathsFoot}>
          <p>Start with the concepts. Follow the path. Build something real.</p>
          <Link href="/learn" className="brand-button brand-button--secondary">
            Explore all learning paths <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
