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

export const metadata = createPageMetadata({
  title: 'Learn',
  description: 'Explore four learning paths across AI engineering, system design, AI-assisted development and cloud production engineering.',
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

  return (
    <PageLayout>
      <section className="page-hero">
        <Container>
          <p className="hero-eyebrow">Learn · Four paths</p>
          <h1>Build the mental models behind the technology.</h1>
          <p>
            Start with first principles, connect ideas across the stack and apply them through practical engineering. Each path brings together concepts, lessons and the decisions behind real systems.
          </p>
        </Container>
      </section>

      <section className="portfolio-section">
        <Container>
          <SectionHeading
            eyebrow="Choose a direction"
            title="Build connected understanding."
            description="These paths reflect the areas I work in and the engineering foundations I want to make easier to understand."
          />
          <div className="learning-path-grid">
            {learningPaths.map((path, index) => {
              const Icon = pathIcons[path.icon];
              const relatedCourses = courses.filter((course) => path.courseSlugs.includes(course.slug));

              return (
                <Reveal key={path.slug} delay={index * 65}>
                  <Card id={path.slug} className="learning-path-card scroll-mt-24">
                    <div className="path-card-top">
                      <Icon size={22} aria-hidden="true" />
                      <span>{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <h2>{path.title}</h2>
                    <p className="path-level">{path.level}</p>
                    <p className="path-description">{path.description}</p>
                    <ul className="path-topics">
                      {path.topics.map((topic) => <li key={topic}>{topic}</li>)}
                    </ul>
                    {relatedCourses.length > 0 ? (
                      <div className="related-courses">
                        <p className="related-courses-eyebrow">Related course material</p>
                        {relatedCourses.map((course) => (
                          <div key={course.slug} className="related-course">
                            <div>
                              <p>{course.title}</p>
                              <span>{course.status === 'published' ? 'Published course' : 'In development'}</span>
                            </div>
                            <Link href={'/courses/' + course.slug}>
                              View {course.title} outline <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="path-course-status">Learning material is being developed.</p>
                    )}
                  </Card>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="portfolio-section portfolio-section--alternate">
        <Container className="resource-callout">
          <div>
            <p className="section-heading-eyebrow">Further reading</p>
            <h2>Go deeper with documentation and references.</h2>
            <p>A curated collection of official documentation, technical references and tools that support the learning paths.</p>
          </div>
          <Link href="/resources" className="brand-button brand-button--primary">
            <BookOpen size={15} aria-hidden="true" /> Browse resources <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </Container>
      </section>

      <section className="portfolio-section">
        <Container className="blog-callout">
          <div>
            <p className="section-heading-eyebrow">Keep exploring</p>
            <h2>Ideas and lessons from real engineering work.</h2>
            <p>Visit the blog for technical explanations, project notes and engineering decisions.</p>
          </div>
          <Link href="/blog" className="text-link">
            Read the blog <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </Container>
      </section>
    </PageLayout>
  );
}
