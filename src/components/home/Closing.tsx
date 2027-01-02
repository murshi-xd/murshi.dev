import { ArrowUpRight } from 'lucide-react';
import { EmailButton } from '@/components/contact/EmailButton';
import { FlowField } from '@/components/shared/FlowField';
import page from '@/components/shared/page.module.css';
import styles from './home.module.css';

export function Closing() {
  return (
    <section id="contact" className={styles.closing}>
      <FlowField className={styles.closingField} />
      <div className={page.inner}>
        <h2>Always learning. Always building.</h2>
        <p className={styles.closingText}>
          I enjoy connecting with people working on AI systems, healthcare technology, data-driven
          products and thoughtful software engineering.
        </p>
        <div className={`${page.actions} ${styles.closingActions}`}>
          <EmailButton />
          <a
            href="https://linkedin.com/in/murshidpp"
            target="_blank"
            rel="noopener noreferrer"
            className="brand-button brand-button--secondary"
          >
            LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
