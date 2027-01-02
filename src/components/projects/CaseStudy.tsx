import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, ExternalLink } from 'lucide-react';
import { Reveal } from '@/components/shared/Reveal';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import { projectCardText, type Project, type ProjectCaseStudy } from '@/content/projects';
import { ProjectCard } from './ProjectCard';
import { ProjectCover } from './ProjectCover';
import styles from './projects.module.css';

type StudiedProject = Project & { caseStudy: ProjectCaseStudy };

/** One part of the study: its heading on the left, what it says on the right. */
function Part({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className={styles.part}>
      <div className={styles.partHead}>
        <h2>{title}</h2>
        {note ? <p className={styles.partNote}>{note}</p> : null}
      </div>
      <div>{children}</div>
    </section>
  );
}

/**
 * A project's case study. It opens with the title and line its card shows, a link to the code and
 * the project's picture, then sets out the challenge,
 * the approach, the system design and the evidence, and closes on the takeaway.
 */
export function CaseStudy({ project, others }: { project: StudiedProject; others: Project[] }) {
  const study = project.caseStudy;
  const { title, text } = projectCardText(project);
  const source = project.repositoryUrl
    ? { label: 'View source code', url: project.repositoryUrl }
    : project.website;
  // A study without public code rests on what public pages say, or on my own unpublished work.
  const notes = project.repositoryUrl
    ? {
        approach:
          'The steps below describe the implementation and workflow documented in the project source.',
        blocks:
          'A high-level view of the components and responsibilities evidenced by the project.',
        evidenceTitle: 'What the available project artefacts support.',
        evidence:
          'These points are grounded in the repository and project documentation; they are not claims of a measured production impact.',
      }
    : !source
      ? {
          approach: 'The steps below follow the original work and its code.',
          blocks: 'A high-level view of the parts that make it up.',
          evidenceTitle: 'What the work found.',
          evidence: 'These results come from my own code and report, which are not public.',
        }
      : {
          approach: 'The steps below follow how the project is described in public.',
          blocks: 'The parts that make it up, as described in public.',
          evidenceTitle: 'What anyone can check.',
          evidence: 'These points come from public pages about the project.',
        };
  // A pattern that stays the same for each study.
  const motif = project.slug.length;

  return (
    <article className={page.page}>
      <header className={styles.studyHead}>
        <div className={page.inner}>
          <Link href="/projects" className={page.back}>
            <ArrowLeft size={16} aria-hidden="true" /> All projects
          </Link>
          <div className={styles.studyTitle}>
            <SectionHead
              heading="h1"
              title={title}
              motif={motif}
              actions={
                source ? (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brand-button brand-button--primary"
                  >
                    {source.label} <ExternalLink size={16} aria-hidden="true" />
                  </a>
                ) : null
              }
            >
              {text}
            </SectionHead>
          </div>
          <ProjectCover project={project} />
        </div>
      </header>

      <div className={styles.studyBody}>
        <div className={page.inner}>
          <Part title="What needed to be solved?">
            <p className={styles.partLead}>{study.challenge}</p>
          </Part>

          <Part title="What the project brings together">
            <p className={styles.partLead}>{study.introduction}</p>
            <p className={styles.partMore}>{project.summary}</p>
            <p className={styles.technologies}>{project.tags.join(' · ')}</p>
          </Part>

          <Part title="How the work was structured." note={notes.approach}>
            <ol role="list" className={styles.steps}>
              {study.approach.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </li>
              ))}
            </ol>
          </Part>

          <Part title="The main building blocks." note={notes.blocks}>
            <ol role="list" className={styles.layers}>
              {study.architecture.map((layer) => (
                <li key={layer.layer}>
                  <h3>{layer.layer}</h3>
                  <p>{layer.detail}</p>
                </li>
              ))}
            </ol>
          </Part>

          <Part title={notes.evidenceTitle} note={notes.evidence}>
            <ul className={styles.evidence}>
              {study.evidence.map((item) => (
                <li key={item}>
                  <Check aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {study.limitations.length > 0 ? (
              <div className={styles.limits}>
                <h3>Scope and limitations</h3>
                <ul>
                  {study.limitations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Part>
        </div>
      </div>

      <section className={styles.takeaway}>
        <div className={page.inner}>
          <h2>The takeaway</h2>
          <p className={styles.takeawayText}>{study.takeaway}</p>
          <div className={page.actions}>
            {source ? (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="brand-button brand-button--primary"
              >
                {source.label} <ExternalLink size={16} aria-hidden="true" />
              </a>
            ) : null}
            <Link href="/projects" className="brand-button brand-button--secondary">
              <ArrowLeft size={16} aria-hidden="true" /> Back to all projects
            </Link>
          </div>
        </div>
      </section>

      {others.length > 0 ? (
        <section className={styles.more}>
          <div className={page.inner}>
            <h2>More projects</h2>
            <div className={styles.projects}>
              {others.map((other, index) => (
                <Reveal
                  key={other.slug}
                  delay={index * 80}
                  className={others.length === 1 ? styles.projectLead : undefined}
                >
                  <ProjectCard project={other} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
