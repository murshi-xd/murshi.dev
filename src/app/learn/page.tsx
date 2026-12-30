import Link from 'next/link';
import { Heading } from '@once-ui-system/core/components/Heading';
import { Row } from '@once-ui-system/core/components/Row';
import { Text } from '@once-ui-system/core/components/Text';
import {
  ArrowUpRight,
  BrainCircuit,
  BookOpen,
  Cloud,
  Network,
  Workflow,
} from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PageHero } from '@/components/shared/PageHero';
import { Section } from '@/components/shared/Section';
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
      <div className="learn-page">
      <PageHero
        className="page-hero--learn"
        eyebrow="Learn · Four engineering paths"
        title="Learn to understand the system, not just use the tools."
        description="Build the mental models behind modern software. Choose a programme to explore its curriculum, engineering decisions and practical work."
      />

      <Section className="learn-paths-section">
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
                      <Row className="path-card-top" vertical="center" horizontal="between">
                        <Icon size={22} aria-hidden="true" />
                        <Text as="span" textVariant="label-default-xs" family="code" onBackground="neutral-weak">
                          {String(index + 1).padStart(2, '0')}
                        </Text>
                      </Row>
                      <Heading as="h2" textVariant="heading-strong-l" onBackground="neutral-strong" className="path-title">
                        {path.title}
                      </Heading>
                      <Text as="p" textVariant="label-strong-s" onBackground="brand-strong" className="path-level">
                        {path.level}
                      </Text>
                      <Text as="p" textVariant="body-default-m" onBackground="neutral-weak" className="path-description">
                        {path.description}
                      </Text>

                      <div className="path-topics-block">
                        <Text as="p" textVariant="label-strong-s" onBackground="brand-strong" className="path-detail-label">
                          Key areas
                        </Text>
                        <ul className="path-topics">
                          {path.topics.map((topic) => (
                            <li key={topic}>
                              <Text as="span" textVariant="body-default-s" onBackground="neutral-weak">
                                {topic}
                              </Text>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Row className="path-card-footer" vertical="center" horizontal="between" gap="12">
                        <Text
                          as="span"
                          textVariant="label-default-xs"
                          className={isPublished ? 'path-status path-status--published' : 'path-status'}
                        >
                          {isPublished ? 'Available' : 'In development'}
                        </Text>
                        <span className="path-link">
                          <Text as="span" textVariant="label-strong-s" onBackground="brand-strong">
                            Explore course
                          </Text>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </span>
                      </Row>
                    </Card>
                  </Link>
                </Reveal>
              );
            })}
          </div>
      </Section>

      <Section tone="alternate">
          <SectionHeading
            eyebrow="Keep learning"
            title="Use reliable references. Then put the ideas into practice."
            description="Use the resource library for primary documentation, and the blog for explanations and lessons from engineering work."
          />
          <div className="learn-next-grid">
            <Card className="learn-next-card">
              <BookOpen size={22} className="text-blue-300" aria-hidden="true" />
              <Heading as="h3" textVariant="heading-strong-m" onBackground="neutral-strong">
                Official documentation and references
              </Heading>
              <Text as="p" textVariant="body-default-m" onBackground="neutral-weak">
                Curated primary sources for AI, software, data, cloud and security.
              </Text>
              <Button href="/resources" variant="primary" suffixIcon="arrowUpRight" className="mt-auto">
                Browse resources
              </Button>
            </Card>
            <Card className="learn-next-card">
              <Network size={22} className="text-blue-300" aria-hidden="true" />
              <Heading as="h3" textVariant="heading-strong-m" onBackground="neutral-strong">
                Engineering notes and explanations
              </Heading>
              <Text as="p" textVariant="body-default-m" onBackground="neutral-weak">
                Longer-form thinking on architecture, experiments and practical engineering decisions.
              </Text>
              <Button href="/blog" variant="secondary" suffixIcon="arrowRight" className="mt-auto">
                Visit the blog
              </Button>
            </Card>
          </div>
      </Section>
      </div>
    </PageLayout>
  );
}
