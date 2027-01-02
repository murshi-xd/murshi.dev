import Link from 'next/link';
import { ArrowUpRight, BrainCircuit, Cloud, Network, Workflow } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import styles from '@/components/learn/learn.module.css';
import { Reveal } from '@/components/shared/Reveal';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import { loadPublicCourses, loadPublicLearningPaths } from '@/content/cms-readers';
import { createPageMetadata } from '@/lib/metadata';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';

const description =
  'Explore four practical programmes covering AI Engineering, System Design & Architecture, AI-Assisted Software Engineering, and Cloud & Production Engineering.';

export const metadata = createPageMetadata({
  title: 'Learn AI and Software Engineering',
  description,
  path: '/learn',
});

const pathIcons = {
  brain: BrainCircuit,
  network: Network,
  workflow: Workflow,
  cloud: Cloud,
};

export default async function LearnPage() {
  const [learningPaths, courses] = await Promise.all([
    loadPublicLearningPaths(),
    loadPublicCourses(),
  ]);

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            webPageStructuredData({ path: '/learn', name: 'Learn AI and Software Engineering', description }),
          ),
        }}
      />
      <div className={page.page}>
        <div className={styles.learnIntro}>
          <div className={page.inner}>
            <SectionHead
              heading="h1"
              title="Learn to understand the system, not just use the tools."
              motif={3}
            >
              Build the mental models behind modern software. Choose a programme to explore its
              curriculum, engineering decisions and practical work.
            </SectionHead>
          </div>
        </div>

        <section className={styles.learnPaths}>
          <div className={page.inner}>
            <Reveal>
              <SectionHead title="Four paths. One engineering mindset.">
                Start with the area closest to the systems you want to build. Open a path to explore
                its full curriculum.
              </SectionHead>
            </Reveal>

            <div className={styles.lanes}>
              {learningPaths.map((path, index) => {
                const Icon = pathIcons[path.icon];
                const relatedCourse = courses.find((course) =>
                  path.courseSlugs.includes(course.slug),
                );
                const courseHref = relatedCourse ? `/courses/${relatedCourse.slug}` : '/learn';
                const isPublished = relatedCourse?.status === 'published';

                return (
                  <Reveal key={path.slug} className={styles.laneSlot}>
                    <Link
                      id={path.slug}
                      href={courseHref}
                      className={`${styles.lane} scroll-mt-28`}
                      data-tone={index % 4}
                    >
                      <div className={styles.laneText}>
                        <Icon className={styles.laneIcon} size={26} aria-hidden="true" />
                        <h3>{path.title}</h3>
                        <p className={styles.laneLevel}>{path.level}</p>
                        <p className={styles.laneAbout}>{path.description}</p>
                        <div className={styles.laneFoot}>
                          <span
                            className={page.status}
                            data-state={isPublished ? 'available' : undefined}
                          >
                            {isPublished ? 'Available' : 'In development'}
                          </span>
                          <span className={page.moreLink}>
                            Explore course <ArrowUpRight size={16} aria-hidden="true" />
                          </span>
                        </div>
                      </div>

                      <div className={styles.laneMap}>
                        <p className={styles.laneMapLabel}>Key areas</p>
                        <ul
                          role="list"
                          className={styles.stops}
                          style={{ '--stops': path.topics.length } as React.CSSProperties}
                        >
                          {path.topics.map((topic) => (
                            <li key={topic}>{topic}</li>
                          ))}
                        </ul>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
