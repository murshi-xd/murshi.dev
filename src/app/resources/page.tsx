import { createPageMetadata } from '@/lib/metadata';
import {
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  Cloud,
  Code2,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import styles from '@/components/resources/resources.module.css';
import { Reveal } from '@/components/shared/Reveal';
import { SectionHead } from '@/components/shared/SectionHead';
import page from '@/components/shared/page.module.css';
import { loadPublicResources, type CmsResource } from '@/content/cms-readers';
import { serializeJsonLd, webPageStructuredData } from '@/lib/site';

export const metadata = createPageMetadata({
  title: 'Engineering and AI Learning Resources',
  description:
    'A curated starting point for official engineering, AI, data, cloud and security documentation.',
  path: '/resources',
});

const collections = [
  {
    icon: BrainCircuit,
    title: 'AI engineering',
    description: 'Model platforms, AI application patterns and open machine-learning tooling.',
    resources: [
      {
        name: 'OpenAI platform documentation',
        detail: 'API guides, model capabilities and examples.',
        href: 'https://platform.openai.com/docs',
      },
      {
        name: 'Hugging Face documentation',
        detail: 'Models, datasets, Transformers and the Hub.',
        href: 'https://huggingface.co/docs',
      },
      {
        name: 'LangChain documentation',
        detail: 'Framework documentation for LLM applications and agents.',
        href: 'https://docs.langchain.com/',
      },
    ],
  },
  {
    icon: Code2,
    title: 'Software engineering',
    description:
      'Core web technologies, application frameworks and programming language references.',
    resources: [
      {
        name: 'MDN Web Docs',
        detail: 'Web platform reference for HTML, CSS and JavaScript.',
        href: 'https://developer.mozilla.org/',
      },
      {
        name: 'React documentation',
        detail: 'Learn components, state, hooks and application patterns.',
        href: 'https://react.dev/learn',
      },
      {
        name: 'TypeScript handbook',
        detail: 'Types, narrowing, functions and advanced type patterns.',
        href: 'https://www.typescriptlang.org/docs/',
      },
      {
        name: 'Next.js documentation',
        detail: 'App Router, rendering, routing and deployment concepts.',
        href: 'https://nextjs.org/docs',
      },
    ],
  },
  {
    icon: Database,
    title: 'Data & machine learning',
    description:
      'Practical references for model development, numerical computing and data analysis.',
    resources: [
      {
        name: 'PyTorch documentation',
        detail: 'Tensors, autograd, neural networks and model training.',
        href: 'https://pytorch.org/docs/stable/index.html',
      },
      {
        name: 'scikit-learn user guide',
        detail: 'Preprocessing, estimators, model selection and evaluation.',
        href: 'https://scikit-learn.org/stable/user_guide.html',
      },
      {
        name: 'pandas documentation',
        detail: 'Data structures, cleaning, transformation and analysis.',
        href: 'https://pandas.pydata.org/docs/',
      },
    ],
  },
  {
    icon: Cloud,
    title: 'Cloud & infrastructure',
    description: 'Official references for cloud services, containers and orchestration.',
    resources: [
      {
        name: 'AWS documentation',
        detail: 'Service guides, architecture references and tutorials.',
        href: 'https://docs.aws.amazon.com/',
      },
      {
        name: 'Docker documentation',
        detail: 'Images, containers, builds and deployment workflows.',
        href: 'https://docs.docker.com/',
      },
      {
        name: 'Kubernetes documentation',
        detail: 'Concepts, workloads, networking and cluster operations.',
        href: 'https://kubernetes.io/docs/home/',
      },
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Security & responsible engineering',
    description: 'Security verification guidance and frameworks for assessing AI risk.',
    resources: [
      {
        name: 'OWASP Application Security Verification Standard',
        detail: 'A basis for testing web application security controls.',
        href: 'https://owasp.org/www-project-application-security-verification-standard/',
      },
      {
        name: 'OWASP Top 10',
        detail: 'Awareness of common web application security risks.',
        href: 'https://owasp.org/www-project-top-ten/',
      },
      {
        name: 'NIST AI Risk Management Framework',
        detail: 'A framework for managing risks across AI system lifecycles.',
        href: 'https://www.nist.gov/itl/ai-risk-management-framework',
      },
    ],
  },
];

const resourceIcons = { BrainCircuit, Code2, Database, Cloud, ShieldCheck } as const;

/** An address for each collection, so the links under the page's opening can jump to it. */
function collectionIds(titles: string[]): string[] {
  const taken = new Set<string>();
  return titles.map((title) => {
    const plain =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'collection';
    let id = plain;
    for (let copy = 2; taken.has(id); copy += 1) id = `${plain}-${copy}`;
    taken.add(id);
    return id;
  });
}

export default async function ResourcesPage() {
  const cmsResources = await loadPublicResources();
  const groupedResources = new Map<string, CmsResource[]>();
  for (const resource of cmsResources ?? []) {
    groupedResources.set(resource.category, [
      ...(groupedResources.get(resource.category) ?? []),
      resource,
    ]);
  }
  const displayedCollections =
    cmsResources === null
      ? collections
      : Array.from(groupedResources.entries()).map(([title, items]) => ({
          icon: resourceIcons[items[0].icon],
          title,
          description: `A curated collection of ${items.length} official references.`,
          resources: items.map((item) => ({
            name: item.title,
            detail: item.detail,
            href: item.url,
          })),
        }));
  const ids = collectionIds(displayedCollections.map((collection) => collection.title));

  return (
    <PageLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            webPageStructuredData({
              path: '/resources',
              name: 'Engineering and AI Learning Resources',
              description:
                'A curated starting point for official engineering, AI, data, cloud and security documentation.',
            }),
          ),
        }}
      />
      <div className={page.page}>
        <div className={styles.resourcesIntro}>
          <div className={page.inner}>
            <SectionHead heading="h1" title="Start with the source." motif={1}>
              A practical collection of official documentation and foundational references for
              building across AI, software, data, infrastructure and security. These links are
              starting points—not a substitute for understanding the underlying concepts.
            </SectionHead>

            <p id="resources-kind" className={styles.kind}>
              <BookOpen size={18} aria-hidden="true" />
              Official documentation and primary references
            </p>
            {displayedCollections.length > 0 ? (
              <nav aria-labelledby="resources-kind">
                <ul role="list" className={styles.jump}>
                  {displayedCollections.map(({ title }, index) => (
                    <li key={title}>
                      <a href={`#${ids[index]}`}>{title}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </div>

        <div className={styles.collections}>
          <div className={page.inner}>
            {displayedCollections.map(({ icon: Icon, title, description, resources }, index) => (
              <section
                key={title}
                id={ids[index]}
                aria-labelledby={`${ids[index]}-title`}
                className={styles.collection}
              >
                <div className={page.split}>
                  <Reveal className={styles.collectionHead}>
                    <Icon className={styles.collectionIcon} size={26} aria-hidden="true" />
                    <h2 id={`${ids[index]}-title`}>{title}</h2>
                    <p className={styles.collectionAbout}>{description}</p>
                  </Reveal>
                  <ul role="list">
                    {resources.map((resource) => (
                      <li key={resource.href} className={styles.resource}>
                        <div>
                          <h3>{resource.name}</h3>
                          <p>{resource.detail}</p>
                        </div>
                        <a
                          href={resource.href}
                          aria-label={`Open official resource: ${resource.name}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${page.moreLink} ${styles.open}`}
                        >
                          Open official resource <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
