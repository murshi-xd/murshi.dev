import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import page from '@/components/shared/page.module.css';
import { projectCardText, type Project } from '@/content/projects';
import { ProjectCover } from './ProjectCover';
import styles from './projects.module.css';

type Props = {
  project: Project;
  /** `h2` where the cards are the page's main list, `h3` inside a titled section. */
  heading?: 'h2' | 'h3';
};

/**
 * One project: its picture, a short title, a short line and one link. The link covers the whole
 * card: it opens the case study, or, for a project that has no study, its repository or public page.
 */
export function ProjectCard({ project, heading: Heading = 'h3' }: Props) {
  const { title, text } = projectCardText(project);
  const outside = project.repositoryUrl
    ? { label: 'View repository', url: project.repositoryUrl }
    : project.website;

  return (
    <article className={styles.project}>
      <ProjectCover project={project} />
      <div className={styles.projectText}>
        <Heading>{title}</Heading>
        <p className={styles.projectSummary}>{text}</p>
        {project.caseStudy ? (
          <Link
            href={`/projects/${project.slug}`}
            className={`${page.moreLink} ${styles.projectLink} ${styles.opensCard}`}
          >
            Read case study <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : outside ? (
          <a
            href={outside.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${page.moreLink} ${styles.projectLink} ${styles.opensCard}`}
          >
            {outside.label} <ExternalLink size={15} aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </article>
  );
}
