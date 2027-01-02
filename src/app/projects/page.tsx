import { PageLayout } from '@/components/layout/PageLayout';
import { ProjectCard } from '@/components/projects/ProjectCard';
import styles from '@/components/projects/projects.module.css';
import { Reveal } from '@/components/shared/Reveal';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import { loadPublicProjects } from '@/content/cms-readers';
import { createPageMetadata } from '@/lib/metadata';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';

const description =
  'Case studies by Muhammed Murshid: an AI agent platform, speech to text, knowledge search, cloud releases, web and mobile apps, and machine learning.';

export const metadata = createPageMetadata({
  title: 'AI and Software Engineering Projects',
  description,
  path: '/projects',
});

export default async function ProjectsPage() {
  const projects = await loadPublicProjects();

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            webPageStructuredData({ path: '/projects', name: 'AI and Software Engineering Projects', description }),
          ),
        }}
      />
      <div className={page.page}>
        <div className={styles.listIntro}>
          <div className={page.inner}>
            <SectionHead heading="h1" title="Engineering ideas, made tangible." motif={2}>
              A selection of professional, freelance, independent and academic work across AI
              products, web and mobile apps, machine learning and data analysis. Detailed case studies explain the problem, design
              choices and evidence behind selected projects.
            </SectionHead>
          </div>
        </div>

        <div className={styles.listBody}>
          <div className={page.inner}>
            <div className={styles.projects}>
              {projects.map((project, index) => (
                <Reveal
                  key={project.slug}
                  delay={index > 0 && index % 2 === 0 ? 80 : 0}
                  className={
                    index === 0 || (index === projects.length - 1 && index % 2 === 1)
                      ? styles.projectLead
                      : undefined
                  }
                >
                  <ProjectCard project={project} heading="h2" />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
