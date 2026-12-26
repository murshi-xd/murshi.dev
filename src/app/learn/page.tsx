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
import { Reveal } from '@/components/shared/Reveal';
import { learningPaths } from '@/content/learning-paths';
import { getCourses } from '@/content/courses';
import { getLessons } from '@/content/lessons';

export const metadata = createPageMetadata({
  title: 'Learn',
  description: 'Four practical learning paths across AI engineering, system design, AI-assisted development and cloud production engineering.',
  path: '/learn',
});

const pathIcons = {
  brain: BrainCircuit,
  network: Network,
  workflow: Workflow,
  cloud: Cloud,
};

export default function LearnPage() {
  const courses = getCourses();
  const lessons = getLessons();
  const publishedCourses = courses.filter((course) => course.status === 'published');
  const inDevelopmentCourses = courses.filter((course) => course.status === 'in-development');
  const draftLessons = lessons.filter((lesson) => lesson.status === 'draft');

  return (
    <PageLayout>
      <section className="page-hero learn-hero">
        <Container>
          <p className="hero-eyebrow">Learn · Four engineering paths</p>
          <h1>Learn to understand the system, not just use the tools.</h1>
          <p>
            Build the mental models behind modern software. Each path connects core concepts
            with engineering decisions and practical work, so you can understand why a system
            works—not only how to follow a tutorial.
          </p>
          <div className="learn-overview" aria-label="Learning platform status">
            <div className="learn-overview-item">
              <strong>{learningPaths.length}</strong>
              <span>Learning paths</span>
            </div>
            <div className="learn-overview-item">
              <strong>{publishedCourses.length}</strong>
              <span>Published courses</span>
            </div>
            <div className="learn-overview-item">
              <strong>{inDevelopmentCourses.length}</strong>
              <span>Courses in development</span>
            </div>
            <div className="learn-overview-item">
              <strong>{draftLessons.length}</strong>
              <span>Draft lesson previews</span>
            </div>
          </div>
        </Container>
      </section>

      <section className="portfolio-section">
        <Container>
          <SectionHeading
            eyebrow="Choose a direction"
            title="Four paths. One engineering mindset."
            description="Start with the area closest to the systems you want to build. Each path explains who it is for, what you will explore and what learning material is currently available."
          />
          <div className="learning-path-grid">
            {learningPaths.map((path, index) => {
              const Icon = pathIcons[path.icon];
              const relatedCourses = courses.filter((course) => path.courseSlugs.includes(course.slug));
              const relatedLessons = lessons.filter((lesson) =>
                relatedCourses.some((course) => course.slug === lesson.courseSlug),
              );
              const publishedRelatedCourses = relatedCourses.filter((course) => course.status === 'published');
              const developmentRelatedCourses = relatedCourses.filter((course) => course.status === 'in-development');

              return (
                <Reveal key={path.slug} delay={index * 65}>
                  <Card id={path.slug} className="learning-path-card learn-path-card scroll-mt-24">
                    <div className="path-card-top">
                      <Icon size={22} aria-hidden="true" />
                      <span>{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <h2>{path.title}</h2>
                    <p className="path-level">{path.level}</p>
                    <p className="path-description">{path.description}</p>

                    <div className="path-audience">
                      <p className="path-detail-label">Who this path is for</p>
                      <p>{path.audience}</p>
                    </div>

                    <div className="path-outcomes">
                      <p className="path-detail-label">What you will work towards</p>
                      <ul>
                        {path.outcomes.map((outcome) => (
                          <li key={outcome}>
                            <span aria-hidden="true" />
                            {outcome}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="path-topics-block">
                      <p className="path-detail-label">Topics covered</p>
                      <ul className="path-topics">
                        {path.topics.map((topic) => <li key={topic}>{topic}</li>)}
                      </ul>
                    </div>

                    <div className="path-material">
                      <div className="path-material-heading">
                        <p className="path-detail-label">Learning material</p>
                        <span className={publishedRelatedCourses.length > 0 ? 'path-status path-status--published' : 'path-status'}>
                          {publishedRelatedCourses.length > 0
                            ? 'Published'
                            : developmentRelatedCourses.length > 0
                              ? 'In development'
                              : 'Outline available'}
                        </span>
                      </div>

                      {relatedCourses.length > 0 ? (
                        <div className="path-course-list">
                          {relatedCourses.map((course) => {
                            const courseLessons = relatedLessons.filter((lesson) => lesson.courseSlug === course.slug);
                            const draftCount = courseLessons.filter((lesson) => lesson.status === 'draft').length;
                            const publishedCount = courseLessons.filter((lesson) => lesson.status === 'published').length;

                            return (
                              <div key={course.slug} className="path-course">
                                <div>
                                  <h3>{course.title}</h3>
                                  <p>
                                    {course.modules.length} modules · {publishedCount} published lessons · {draftCount} draft previews
                                  </p>
                                </div>
                                <Link href={'/courses/' + course.slug} aria-label={'View ' + course.title + ' outline'}>
                                  View outline <ArrowRight size={13} aria-hidden="true" />
                                </Link>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="path-material-note">
                          The path outline is available. Detailed courses and lessons are still being developed.
                        </p>
                      )}
                    </div>
                  </Card>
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
