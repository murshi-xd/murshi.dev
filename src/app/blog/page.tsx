import Link from 'next/link';
import {
  ArrowRight,
  BookOpenText,
  Braces,
  FlaskConical,
  Network,
  Workflow,
} from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata = createPageMetadata({
  title: 'Blog',
  description: 'Engineering notes, architecture breakdowns, practical experiments and lessons from Muhammed Murshid.',
  path: '/blog',
});

const editorialThemes = [
  {
    icon: Network,
    title: 'Architecture breakdowns',
    detail: 'Explore system boundaries, data flows, API design and the trade-offs behind technical decisions.',
  },
  {
    icon: Workflow,
    title: 'Build notes',
    detail: 'Follow implementation choices, debugging, integration work and lessons learned while building software.',
  },
  {
    icon: FlaskConical,
    title: 'Experiments and evaluation',
    detail: 'Understand how models, retrieval approaches and engineering ideas are tested rather than judged by intuition.',
  },
  {
    icon: Braces,
    title: 'Production engineering',
    detail: 'Practical thinking about deployment, reliability, security, observability and maintaining real systems.',
  },
];

export default function BlogPage() {
  return (
    <PageLayout>
      <section className="page-hero blog-hero">
        <Container>
          <p className="hero-eyebrow">Blog · Engineering notes</p>
          <h1>Notes from designing, building and improving real systems.</h1>
          <p>
            A place for the reasoning behind the code: architecture choices, practical experiments,
            implementation lessons and the trade-offs that shape dependable software.
          </p>
        </Container>
      </section>

      <section className="portfolio-section">
        <Container>
          <SectionHeading
            eyebrow="Editorial focus"
            title="What I write about."
            description="The writing will stay close to real engineering practice: explain the problem, show the reasoning, and be clear about what the evidence does and does not prove."
          />
          <div className="blog-theme-grid">
            {editorialThemes.map(({ icon: Icon, title, detail }, index) => (
              <Card key={title} className="blog-theme-card">
                <div className="blog-theme-top">
                  <Icon size={22} className="text-blue-300" aria-hidden="true" />
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="portfolio-section portfolio-section--alternate">
        <Container>
          <div className="blog-publishing-grid">
            <div>
              <p className="section-heading-eyebrow">Publishing status</p>
              <h2>First articles are being prepared.</h2>
              <p>
                There are no published articles yet. I’m preparing pieces that can be supported
                by working code, project artefacts, primary documentation and honest discussion
                of limitations. New posts will appear here after review.
              </p>
              <div className="blog-actions">
                <Link href="/learn" className="brand-button brand-button--secondary">
                  Explore learning paths <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link href="/projects" className="text-link">
                  Explore project case studies <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <Card className="blog-editorial-note">
              <BookOpenText size={24} className="text-blue-300" aria-hidden="true" />
              <p className="blog-editorial-kicker">The editorial principle</p>
              <h3>Show the reasoning, not just the result.</h3>
              <p>
                Explain what was tried, why a decision was made, what failed, how it was evaluated
                and what another engineer can take away from the work.
              </p>
            </Card>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
