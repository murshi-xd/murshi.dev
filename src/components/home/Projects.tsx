import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProjectCard } from '@/components/projects/ProjectCard';
import projectStyles from '@/components/projects/projects.module.css';
import { Reveal } from '@/components/shared/Reveal';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import type { Project } from '@/content/projects';

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <section id="projects" className={page.section}>
      <div className={page.inner}>
        <Reveal>
          <SectionHead title="Ideas tested in real projects.">
            A selection of professional, freelance, independent and academic work across AI
            products, web and mobile apps, machine learning and data analysis.
          </SectionHead>
        </Reveal>

        <div className={projectStyles.projects}>
          {projects.map((project, index) => (
            <Reveal
              key={project.slug}
              delay={index === 2 ? 80 : 0}
              className={index === 0 ? projectStyles.projectLead : undefined}
            >
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>

        <p className={page.sectionAction}>
          <Link href="/projects" className="brand-button brand-button--secondary">
            View all projects <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}
