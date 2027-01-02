import { ArrowUpRight } from 'lucide-react';
import type { Profile } from '@/content/profile';
import styles from './about.module.css';

/** Earlier education, courses, memberships and the coding profile, folded away until asked for. */
export function MoreBackground({ profile }: { profile: Profile }) {
  return (
    <details className={styles.more}>
      <summary>Additional education, courses, memberships and coding profile</summary>
      <div className={styles.moreGrid}>
        <div>
          {profile.education.slice(2).map((item) => (
            <div key={item.qualification} className={styles.moreItem}>
              <strong>{item.qualification}</strong>
              <span>{item.institution}</span>
              {item.period ? <span>{item.period}</span> : null}
              {item.result ? <span>{item.result}</span> : null}
            </div>
          ))}
          <h3>Technical courses</h3>
          {profile.developmentCourses.map((item) => (
            <div key={item.title} className={styles.moreItem}>
              {item.url ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
              ) : (
                <strong>{item.title}</strong>
              )}
              <span>
                {item.provider} · {item.period}
              </span>
            </div>
          ))}
        </div>
        <div>
          <h3>Professional memberships</h3>
          {profile.memberships.map((item) => (
            <div key={item.title} className={styles.moreItem}>
              {item.url ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
              ) : (
                <strong>{item.title}</strong>
              )}
              <span>
                {item.organisation} · {item.period}
              </span>
            </div>
          ))}
          <h3>Problem-solving in practice</h3>
          <div className={styles.moreItem}>
            <a href={profile.codingProfile.url} target="_blank" rel="noopener noreferrer">
              {profile.codingProfile.label} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <span>{profile.codingProfile.description}</span>
          </div>
        </div>
      </div>
    </details>
  );
}
