import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  BookOpen,
  Cloud,
  Network,
  Workflow,
} from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PageHero } from '@/components/shared/PageHero';
import { Reveal } from '@/components/shared/Reveal';
import { loadPublicLearningPaths, loadPublicCourses } from '@/content/cms-readers';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';

export const metadata = createPageMetadata({
  title: 'Learn',
  description: 'Explore four practical programmes covering AI Engineering, System Design & Architecture, AI-Assisted Software Engineering, and Cloud & Production Engineering.',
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(webPageStructuredData({ path: '/learn', name: 'Learn', description: 'Explore four practical programmes covering AI Engineering, System Design & Architecture, AI-Assisted Software Engineering, and Cloud & Production Engineering.' })) }} />
      <PageHero
        eyebrow="Learn · Four engineering paths"
        title="Learn to understand the system, not just use the tools."
        description="Build the mental models behind modern software. Choose a programme to explore its curriculum, engineering decisions and practical work."
      />

      <section className="portfolio-section">
        <Container>
          <SectionHeading
            eyebrow="Choose a direction"
            title="Four paths. One engineering mindset."
            description="Start with the area closest to the systems you want to build. Open a path to explore its full curriculum."
          />
          <div className="learning-path-grid">
            {learningPaths.map((path, index) => {
              const Icon = pathIcons[path.icon];
              const relatedCourse = courses.find((course) => path.courseSlugs.includes(course.slug));
              const courseHref = relatedCourse ? `/courses/${relatedCourse.slug}` : '/learn';
              const isPublished = relatedCourse?.status === 'published';

              return (
                <Reveal key={path.slug} delay={index * 65}>
                  <Link
                    id={path.slug}
                    href={courseHref}
                    aria-label={`Open ${path.title} course`}
                    className="path-card-link scroll-mt-24"
                  >
                    <Card className="learning-path-card learn-path-card">
                      <div className="path-card-top">
                        <Icon size={22} aria-hidden="true" />
                        <span>{String(index + 1).padStart(2, '0')}</span>
                      </div>
                      <h2>{path.title}</h2>
                      <p className="path-level">{path.level}</p>
                      <p className="path-description">{path.description}</p>

                      <div className="path-topics-block">
                        <p className="path-detail-label">Key areas</p>
                        <ul className="path-topics">
                          {path.topics.map((topic) => <li key={topic}>{topic}</li>)}
                        </ul>
                      </div>

                      <div className="path-card-footer">
                        <span className={isPublished ? 'path-status path-status--published' : 'path-status'}>
                          {isPublished ? 'Available' : 'In development'}
                        </span>
                        <span className="path-link">
                          Explore course <ArrowUpRight size={15} aria-hidden="true" />
                        </span>
                      </div>
                    </Card>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="portfolio-section portfolio-section--alternate">
        <Container>
          <SectionHeading
            eyebrow="Keep learning"
            title="Use reliable references. Then put the ideas into practice."
            description="Use the resource library for primary documentation, and the blog for explanations and lessons from engineering work."
          />
          <div className="learn-next-grid">
            <Card className="learn-next-card">
              <BookOpen size={22} className="text-blue-300" aria-hidden="true" />
              <h3>Official documentation and references</h3>
              <p>Curated primary sources for AI, software, data, cloud and security.</p>
              <Link href="/resources" className="brand-button brand-button--primary">
                Browse resources <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </Card>
            <Card className="learn-next-card">
              <Network size={22} className="text-blue-300" aria-hidden="true" />
              <h3>Engineering notes and explanations</h3>
              <p>Longer-form thinking on architecture, experiments and practical engineering decisions.</p>
              <Link href="/blog" className="text-link">
                Visit the blog <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </Card>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
