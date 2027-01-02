import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowUpRight, Mail } from 'lucide-react';
import { Journey } from '@/components/about/Journey';
import { MoreBackground } from '@/components/about/MoreBackground';
import { Skills } from '@/components/about/Skills';
import styles from '@/components/about/about.module.css';
import { PageLayout } from '@/components/layout/PageLayout';
import page from '@/components/shared/page.module.css';
import { loadPublicProfile } from '@/content/cms-readers';
import { contactEmail } from '@/content/contact';
import { createPageMetadata } from '@/lib/metadata';
import { personStructuredData, serializeJsonLd, webPageStructuredData } from '@/lib/site';

const title = 'About Muhammed Murshid';
const description =
  'Background, experience, education and skills of Muhammed Murshid, a software engineer working across applied AI, software architecture, data and cloud systems.';

export const metadata: Metadata = createPageMetadata({ title, description, path: '/about' });

const profiles = [
  { name: 'LinkedIn', href: 'https://linkedin.com/in/murshidpp' },
  { name: 'GitHub', href: 'https://github.com/murshi-xd' },
  { name: 'LeetCode', href: 'https://leetcode.com/u/muhammedmurshidpp/' },
];

const interests = [
  'Agentic AI',
  'Multi-agent systems',
  'Hybrid RAG',
  'Secure healthcare software',
  'Cloud platforms',
  'Data engineering',
  'AI observability',
];

const parts = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'journey', label: 'Journey' },
  { id: 'skills', label: 'Skills' },
  { id: 'editorial-approach', label: 'Editorial approach' },
];

export default async function AboutPage() {
  const profile = await loadPublicProfile();
  const [current] = profile.experience;

  const work = profile.experience.map((item) => ({
    title: item.role,
    place: item.organisation,
    when: item.period,
    lines: [item.description],
  }));
  const studies = profile.education.slice(0, 2).map((item) => ({
    title: item.qualification,
    place: item.institution,
    when: item.period ?? '',
    lines: item.result ? [item.result] : [],
  }));
  const certificates = [
    ...profile.certifications.map((item) => ({
      title: item.title,
      place: item.issuer,
      when: item.issued,
      lines: [],
      url: item.url,
    })),
    ...profile.memberships.slice(0, 1).map((item) => ({
      title: item.title,
      place: item.organisation,
      when: item.period,
      lines: [],
    })),
  ];

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            webPageStructuredData({
              path: '/about',
              name: title,
              description,
              type: 'ProfilePage',
              mainEntity: 'https://murshi.dev/#person',
            }),
            {
              '@context': 'https://schema.org',
              ...personStructuredData,
              mainEntityOfPage: { '@id': 'https://murshi.dev/about#webpage' },
            },
          ]),
        }}
      />
      <div className={page.page}>
        <div className={`${page.inner} ${styles.layout}`}>
          <aside className={styles.card} aria-label="At a glance">
            <div className={styles.photo}>
              <Image
                src="/portfolio/muhammed-murshid.jpg"
                width={200}
                height={200}
                alt="Muhammed Murshid"
                priority
              />
            </div>
            {current ? (
              <div>
                <p className={styles.now}>{current.role}</p>
                <p className={styles.place}>{current.organisation}</p>
              </div>
            ) : null}
            <nav className={styles.jumps} aria-label="On this page">
              <ul role="list">
                {parts.map(({ id, label }) => (
                  <li key={id}>
                    <a href={`#${id}`}>{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div>
            <section id="introduction" aria-labelledby="about-name">
              <h1 id="about-name" className={styles.name}>
                Muhammed Murshid
              </h1>
              <p className={styles.role}>Software Engineer · Applied AI</p>
              <ul role="list" className={styles.links}>
                {profiles.map(({ name, href }) => (
                  <li key={name}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {name} <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${contactEmail}`}>
                    <Mail size={15} aria-hidden="true" /> Email
                  </a>
                </li>
              </ul>

              <div className={styles.prose}>
                <p>
                  My background combines computer science and applied data science. I hold an MSc in
                  Applied Data Science and a B.Eng in Computer Science. I use that foundation to
                  look beyond individual tools and understand the wider systems, people and
                  constraints around a problem.
                </p>
                <p>
                  I work across applied AI, backend and full-stack engineering, data and cloud
                  delivery. I’m particularly interested in how intelligent systems can support real
                  healthcare workflows while keeping permissions, human oversight and reliability at
                  the centre.
                </p>
                <p>
                  My approach is end to end: understand the process, define what good looks like,
                  design clear system boundaries, then build, evaluate and improve the result.
                </p>
              </div>
              <div className={styles.interests}>
                <strong>Areas I’m interested in</strong>
                <ul role="list">
                  {interests.map((interest) => (
                    <li key={interest}>{interest}</li>
                  ))}
                </ul>
              </div>
            </section>

            <section id="journey" className={styles.part} aria-labelledby="about-journey">
              <h2 id="about-journey">Journey</h2>
              <Journey work={work} studies={studies} certificates={certificates} />
            </section>

            <section id="skills" className={styles.part} aria-labelledby="about-skills">
              <h2 id="about-skills">An engineering toolkit across the stack.</h2>
              <p className={styles.partText}>
                Technologies and methods used across AI product development, software engineering,
                data and delivery.
              </p>
              <Skills groups={profile.skillGroups} />
              <MoreBackground profile={profile} />
            </section>

            <section
              id="editorial-approach"
              className={styles.part}
              aria-labelledby="about-editorial"
            >
              <h2 id="about-editorial">Editorial approach</h2>
              <div className={`${styles.prose} ${styles.editorial}`}>
                <p>
                  I write about the design, implementation and evaluation of software systems, with
                  a particular interest in applied AI and healthcare technology.
                </p>
                <p>
                  The material on Murshi.dev focuses on practical engineering reasoning. Articles
                  and case studies aim to explain the problem, system boundaries, implementation
                  choices, evidence, trade-offs and limitations. Examples are illustrative unless a
                  project repository or another source is linked.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
