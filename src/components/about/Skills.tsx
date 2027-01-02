import type { Profile } from '@/content/profile';
import styles from './about.module.css';

/** The engineering toolkit: each area with its tools and methods. */
export function Skills({ groups }: { groups: Profile['skillGroups'] }) {
  return (
    <div className={styles.toolkit}>
      {groups.map((group) => (
        <div key={group.title} className={styles.toolkitRow}>
          <h3>{group.title}</h3>
          <ul role="list" className={styles.skillList}>
            {group.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
