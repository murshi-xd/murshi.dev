import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { LayerStack } from './LayerStack';
import { FlowField } from '@/components/shared/FlowField';
import page from '@/components/shared/page.module.css';
import styles from './home.module.css';

export function HomeHero() {
  return (
    <section className={styles.hero}>
      <FlowField className={styles.heroField} />
      <div className={`${page.inner} ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <h1>Muhammed Murshid.</h1>
          <p className={styles.heroLine}>Think like an engineer. Build with AI.</p>
          <p className={styles.heroPosition}>
            I build dependable AI systems and full-stack software for real-world workflows, with a
            particular interest in healthcare technology.
          </p>
          <div className={page.actions}>
            <Link href="/projects" className="brand-button brand-button--primary">
              Explore my work <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/learn" className="brand-button brand-button--secondary">
              Explore learning paths <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <LayerStack />
      </div>
    </section>
  );
}
