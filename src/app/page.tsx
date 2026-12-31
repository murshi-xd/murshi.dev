import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  BriefcaseBusiness,
  Cloud,
  ExternalLink,
  GraduationCap,
  Mail,
  Network,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { Column } from '@once-ui-system/core/components/Column';
import { Heading } from '@once-ui-system/core/components/Heading';
import { Row } from '@once-ui-system/core/components/Row';
import { Text } from '@once-ui-system/core/components/Text';
import { PageLayout } from '@/components/layout/PageLayout';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/shared/Reveal';
import { loadPublicProjects, loadPublicProfile, loadPublicLearningPaths } from '@/content/cms-readers';

const principles = [
  { number: '01', title: 'Understand', detail: 'Map the problem, users, workflows and constraints before choosing a solution.' },
  { number: '02', title: 'Design', detail: 'Shape the architecture, data flows, permissions and human touchpoints.' },
  { number: '03', title: 'Build', detail: 'Develop maintainable services, interfaces, integrations and AI workflows.' },
  { number: '04', title: 'Evaluate', detail: 'Test behaviour, measure quality and examine failure paths and edge cases.' },
  { number: '05', title: 'Operate', detail: 'Deploy, observe, learn from usage and improve the system over time.' },
];

const pathIcons = {
  brain: BrainCircuit,
  network: Network,
  workflow: Workflow,
  cloud: Cloud,
};

export default async function HomePage() {
  const [projects, profile, learningPaths] = await Promise.all([
    loadPublicProjects(),
    loadPublicProfile(),
    loadPublicLearningPaths(),
  ]);
  const featuredProjects = projects.slice(0, 3);

  return (
    <PageLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(webPageStructuredData({ path: '/', name: 'Muhammed Murshid | Software Engineer · Applied AI', description: 'Software engineer building intelligent systems for real-world workflows across applied AI, full-stack software and cloud systems.' })) }} />
      <div className="home-page">
      <Container>
        <section className="home-hero">
          <Column className="hero-copy" gap="16">
            <Text as="p" textVariant="label-strong-s" onBackground="brand-strong" className="hero-eyebrow">
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              Software Engineer · Applied AI · Cloud & Data
            </Text>
            <Heading as="h1" textVariant="display-strong-xl" onBackground="neutral-strong" className="hero-title">
              Muhammed <span>Murshid.</span>
            </Heading>
            <Text as="p" textVariant="heading-strong-m" onBackground="brand-strong" className="hero-brand-line">
              Think like an engineer. Build with AI.
            </Text>
            <Text as="p" textVariant="body-strong-m" onBackground="neutral-strong" className="hero-positioning">
              Software engineer building intelligent systems for real-world workflows.
            </Text>
            <Text as="p" textVariant="body-default-m" onBackground="neutral-weak" className="hero-lead">
              I work across applied AI, full-stack software and cloud systems, with a particular interest in healthcare technology. My focus is building dependable products that solve practical problems.
            </Text>
            <Row className="hero-actions" wrap gap={10}>
              <Button href="/projects" variant="primary" suffixIcon="arrowUpRight">
                Explore my work
              </Button>
              <Button href="/learn" variant="secondary" suffixIcon="arrowRight">
                Explore learning paths
              </Button>
            </Row>
            <Text as="p" textVariant="label-default-xs" onBackground="neutral-weak" className="hero-tags" aria-label="Areas of engineering">
              <span>AI engineering</span>
              <span className="hero-tag-separator" aria-hidden="true">/</span>
              <span>Software architecture</span>
              <span className="hero-tag-separator" aria-hidden="true">/</span>
              <span>Practical development</span>
            </Text>
          </Column>

          <div className="hero-architecture" role="group" aria-label="Four layers of a dependable AI system">
            <div className="architecture-header">
              <span className="architecture-label">SYSTEM MAP / 01 — A DEPENDABLE AI SYSTEM</span>
            </div>
            <div className="architecture-stack">
              <div className="architecture-layer architecture-layer--orchestration">
                <span className="architecture-symbol"><BrainCircuit size={17} aria-hidden="true" /></span>
                <div className="architecture-copy">
                  <p className="architecture-title">Orchestration & intelligence</p>
                  <p className="architecture-detail">Models · Agents · Tool calling · Workflow control</p>
                </div>
                <span className="architecture-index">01</span>
              </div>
              <div className="architecture-connector"><span /></div>
              <div className="architecture-layer">
                <span className="architecture-symbol"><Network size={17} aria-hidden="true" /></span>
                <div className="architecture-copy">
                  <p className="architecture-title">Knowledge & context</p>
                  <p className="architecture-detail">Retrieval · Structured data · Memory · APIs</p>
                </div>
                <span className="architecture-index">02</span>
              </div>
              <div className="architecture-connector"><span /></div>
              <div className="architecture-layer">
                <span className="architecture-symbol"><Workflow size={17} aria-hidden="true" /></span>
                <div className="architecture-copy">
                  <p className="architecture-title">Execution & integration</p>
                  <p className="architecture-detail">Services · Tools · Events · Product workflows</p>
                </div>
                <span className="architecture-index">03</span>
              </div>
              <div className="architecture-connector"><span /></div>
              <div className="architecture-layer architecture-layer--trust">
                <span className="architecture-symbol"><ShieldCheck size={17} aria-hidden="true" /></span>
                <div className="architecture-copy">
                  <p className="architecture-title">Trust & oversight</p>
                  <p className="architecture-detail">Permissions · Evaluation · Human review · Audit</p>
                </div>
                <span className="architecture-index">04</span>
              </div>
            </div>
            <div className="architecture-statline">
              <span>Designed with boundaries</span>
              <span>Built for real workflows</span>
            </div>
          </div>
        </section>
      </Container>

      <nav className="home-index" aria-label="Explore this page">
        <span className="home-index-label">On this page</span>
        <Link href="#about"><span>01</span> About</Link>
        <Link href="#learning-paths"><span>02</span> Learning paths</Link>
        <Link href="#projects"><span>03</span> Selected work</Link>
        <Link href="#approach"><span>04</span> Approach</Link>
      </nav>

      <section id="about" className="portfolio-section portfolio-section--alternate scroll-mt-24">
        <Container>
          <div className="about-grid">
            <Reveal>
              <SectionHeading
                eyebrow="About · 01"
                title="Software, data and applied AI."
                description="My work sits at the intersection of software engineering, applied data science and product delivery."
              />
              <div className="about-copy">
                <p>
                  My background combines computer science and applied data science. I hold an MSc in Applied Data Science and a B.Eng in Computer Science. I use that foundation to look beyond individual tools and understand the wider systems, people and constraints around a problem.
                </p>
                <p>
                  I work across applied AI, backend and full-stack engineering, data and cloud delivery. I’m particularly interested in how intelligent systems can support real healthcare workflows while keeping permissions, human oversight and reliability at the centre.
                </p>
                <p>
                  My approach is end to end: understand the process, define what good looks like, design clear system boundaries, then build, evaluate and improve the result.
                </p>
              </div>
              <div className="about-note">
                <strong>Areas I’m interested in</strong>
                <span>Agentic AI · Multi-agent systems · Hybrid RAG · Secure healthcare software · Cloud platforms · Data engineering · AI observability</span>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="experience-heading">
                <BriefcaseBusiness size={19} aria-hidden="true" />
                <h2>Professional journey</h2>
              </div>
              <ol className="timeline">
                {profile.experience.map((item) => (
                  <li key={item.role + item.organisation + item.period} className="timeline-item">
                    <h3>{item.role} · {item.organisation}</h3>
                    <p className="timeline-period">{item.period}</p>
                    <p className="timeline-description">{item.description}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </Container>
      </section>

      <section id="learning-paths" className="portfolio-section scroll-mt-24">
        <Container>
          <SectionHeading
            eyebrow="What this platform is about · 02"
            title="Engineering is more than writing code."
            description="Murshi.dev is where I share practical explanations, learning paths and real engineering projects across AI, software architecture and production systems."
          />
          <div className="learning-path-grid">
            {learningPaths.map((path, index) => {
              const Icon = pathIcons[path.icon];
              return (
                <Reveal key={path.slug} delay={index * 65}>
                  <Link
                    href={`/courses/${path.courseSlugs[0]}`}
                    aria-label={`Open ${path.title} course`}
                    className="path-card-link"
                  >
                    <Card className="learning-path-card home-learning-path-card">
                      <div className="path-card-top">
                        <Icon size={22} aria-hidden="true" />
                        <span>{String(index + 1).padStart(2, '0')}</span>
                      </div>
                      <h3>{path.title}</h3>
                      <p className="path-level">{path.level}</p>
                      <p className="path-description">{path.description}</p>
                      <ul className="path-topics">
                        {path.topics.map((topic) => <li key={topic}>{topic}</li>)}
                      </ul>
                      <span className="path-link">
                        Explore course <ArrowUpRight size={14} aria-hidden="true" />
                      </span>
                    </Card>
                  </Link>
                </Reveal>
              );
            })}
          </div>
          <div className="learning-path-footer">
            <p>Start with the concepts. Follow the path. Build something real.</p>
            <Link href="/learn" className="brand-button brand-button--secondary">
              Explore all learning paths <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>

      <section id="projects" className="portfolio-section portfolio-section--alternate scroll-mt-24">
        <Container>
          <SectionHeading
            eyebrow="Selected work · 03"
            title="Ideas tested in real projects."
            description="A selection of independent and academic work across applied machine learning, AI products, MLOps and data analysis."
          />
          <div className="projects-grid">
            {featuredProjects.map((project, index) => (
              <Reveal key={project.slug} delay={index * 65}>
                <Card className="project-card">
                  {project.context ? <p className="project-eyebrow">{project.context}</p> : null}
                  <h3>{project.title}</h3>
                  <p className="project-description">{project.summary}</p>
                  <div className="project-tags">
                    {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                  {(project.caseStudy || project.repositoryUrl) ? (
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4">
                      {project.caseStudy ? (
                        <Link href={'/projects/' + project.slug} className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white">
                          Read case study <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      ) : null}
                      {project.repositoryUrl ? (
                        <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white">
                          Repository <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </Card>
              </Reveal>
            ))}
          </div>
          <div className="section-action">
            <Link href="/projects" className="text-link">
              View all projects <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>

      <section id="approach" className="portfolio-section scroll-mt-24">
        <Container>
          <SectionHeading
            eyebrow="Engineering approach · 04"
            title="Good engineering makes complexity usable."
            description="From understanding the problem to operating the solution, I focus on clear decisions, reliable delivery and systems that can evolve."
          />
          <div className="process-list">
            {principles.map((principle) => (
              <Reveal key={principle.number}>
                <div className="process-row">
                  <span className="process-number">{principle.number}</span>
                  <strong className="process-title">{principle.title}</strong>
                  <p className="process-description">{principle.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="impact" className="portfolio-section portfolio-section--alternate scroll-mt-24">
        <Container>
          <SectionHeading
            eyebrow="Engineering impact · 05"
            title="Engineering with measurable impact."
            description="Selected delivery and infrastructure improvements from my professional work."
          />
          <div className="impact-grid">
            {profile.impact.map((item, index) => (
              <Reveal key={item.headline} delay={index * 65}>
                <Card className="impact-card">
                  <p className="impact-card-value">{item.headline.split(' ').slice(0, 2).join(' ')}</p>
                  <p className="impact-card-title">{item.headline.split(' ').slice(2).join(' ')}</p>
                  <p className="impact-card-detail">{item.detail}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="expertise" className="portfolio-section scroll-mt-24">
        <Container>
          <SectionHeading
            eyebrow="Expertise · 06"
            title="An engineering toolkit across the stack."
            description="Technologies and methods used across AI product development, software engineering, data and delivery."
          />
          <div className="skill-grid">
            {profile.skillGroups.map((group, index) => (
              <Reveal key={group.title} delay={(index % 4) * 45}>
                <div className="skill-tile">
                  <h3>{group.title}</h3>
                  <p>{group.skills.join(' · ')}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="education" className="portfolio-section portfolio-section--alternate scroll-mt-24">
        <Container>
          <SectionHeading
            eyebrow="Background · 07"
            title="Education and professional development."
            description="Academic qualifications, recognised credentials, memberships and ongoing learning."
          />
          <div className="education-grid">
            <Reveal>
              <Card className="education-card">
                <div className="education-heading">
                  <GraduationCap size={20} aria-hidden="true" />
                  <h3>Academic background</h3>
                </div>
                {profile.education.slice(0, 2).map((item) => (
                  <div key={item.qualification} className="education-item">
                    <p className="education-card-title">{item.qualification}</p>
                    <p className="education-card-detail">{item.institution}</p>
                    {item.period ? <p className="education-card-detail">{item.period}</p> : null}
                    {item.result ? <p className="education-result">{item.result}</p> : null}
                  </div>
                ))}
              </Card>
            </Reveal>
            <Reveal delay={90}>
              <Card className="education-card">
                <div className="education-heading">
                  <ShieldCheck size={20} aria-hidden="true" />
                  <h3>Selected credentials</h3>
                </div>
                <ul className="credential-list">
                  {profile.certifications.map((item) => (
                    <li key={item.title}>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.title} <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                      <span>{item.issuer} · {item.issued}</span>
                    </li>
                  ))}
                  {profile.memberships.slice(0, 1).map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span>{item.organisation} · {item.period}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          </div>
          <details className="additional-profile">
            <summary>Additional education, courses, memberships and coding profile</summary>
            <div className="additional-profile-grid">
              <div>
                {profile.education.slice(2).map((item) => (
                  <div key={item.qualification} className="additional-profile-item">
                    <strong>{item.qualification}</strong>
                    <span>{item.institution}</span>
                    {item.period ? <span>{item.period}</span> : null}
                    {item.result ? <span>{item.result}</span> : null}
                  </div>
                ))}
                <h3>Technical courses</h3>
                {profile.developmentCourses.map((item) => (
                  <div key={item.title} className="additional-profile-item">
                    {item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a> : <strong>{item.title}</strong>}
                    <span>{item.provider} · {item.period}</span>
                  </div>
                ))}
              </div>
              <div>
                <h3>Professional memberships</h3>
                {profile.memberships.map((item) => (
                  <div key={item.title} className="additional-profile-item">
                    {item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a> : <strong>{item.title}</strong>}
                    <span>{item.organisation} · {item.period}</span>
                  </div>
                ))}
                <h3>Problem-solving in practice</h3>
                <a href={profile.codingProfile.url} target="_blank" rel="noopener noreferrer" className="coding-profile-link">
                  {profile.codingProfile.label} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <span className="coding-profile-description">{profile.codingProfile.description}</span>
              </div>
            </div>
          </details>
        </Container>
      </section>

      <section id="contact" className="portfolio-section scroll-mt-24">
        <Container>
          <div className="contact-panel">
            <div>
              <p className="contact-eyebrow">Contact · 08</p>
              <h2>Always learning. Always building.</h2>
              <p>
                I enjoy connecting with people working on AI systems, healthcare technology, data-driven products and thoughtful software engineering.
              </p>
            </div>
            <div className="contact-actions">
              <a href="mailto:muhammedmurshidpp0@gmail.com" className="brand-button brand-button--primary">
                <Mail size={15} aria-hidden="true" /> Email me <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href="https://linkedin.com/in/murshidpp" target="_blank" rel="noopener noreferrer" className="brand-button brand-button--secondary">
                LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href="https://github.com/murshi-xd" target="_blank" rel="noopener noreferrer" className="brand-button brand-button--secondary">
                GitHub <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </Container>
      </section>
      </div>
    </PageLayout>
  );
}
