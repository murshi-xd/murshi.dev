import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AboutPage, { metadata as aboutMetadata } from '@/app/about/page';
import ArticlePage, { generateMetadata, generateStaticParams } from '@/app/blog/[slug]/page';
import BlogPage from '@/app/blog/page';
import CookiesPage from '@/app/cookies/page';
import ErrorPage from '@/app/error';
import NotFound from '@/app/not-found';
import ResourcesPage from '@/app/resources/page';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';
import { ArticleList } from '@/components/blog/ArticleList';
import { ArticleView } from '@/components/blog/ArticleView';
import { Button } from '@/components/ui/Button';
import { getArticlesForReview, type Article } from '@/content/articles';
import { loadPublicResources, type CmsResource } from '@/content/cms-readers';
import { profile } from '@/content/profile';

vi.mock('@/content/cms-readers', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/content/cms-readers')>();
  return { ...actual, loadPublicResources: vi.fn(actual.loadPublicResources) };
});

afterEach(cleanup);

const drafts = getArticlesForReview();
const published = (article: Article): Article => ({ ...article, status: 'published' });

/** Every heading in the page's main part, as "H2 Title", in reading order. */
function outline(root: HTMLElement = screen.getByRole('main')): string[] {
  return within(root)
    .getAllByRole('heading')
    .map((heading) => `${heading.tagName} ${heading.textContent}`);
}

/** The structured data a page carries for search engines. */
function structuredData(container: HTMLElement): unknown {
  return JSON.parse(
    container.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null',
  );
}

describe('the Blog page', () => {
  it('opens in the shared look and keeps its wording and heading order', async () => {
    const { container } = render(await BlogPage());

    expect(container.querySelector('.page-hero')).toBeNull();
    expect(outline()).toEqual([
      'H1 AI and software engineering, explained clearly.',
      ...drafts.map((article) => `H2 ${article.title}`),
    ]);
  });

  it('describes itself to search engines as before', async () => {
    const { container } = render(await BlogPage());

    expect(structuredData(container)).toMatchObject({
      '@type': 'WebPage',
      name: 'Engineering Blog',
      url: 'https://murshi.dev/blog',
      description:
        'Practical articles by Muhammed Murshid on applied AI, software architecture, engineering workflows and production systems.',
    });
  });
});

describe('the list of articles', () => {
  it('gives each draft a row: what it is, its title, summary, three tags and one link', () => {
    render(<ArticleList articles={drafts} />);

    const rows = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.closest('li'));
    expect(rows).toHaveLength(drafts.length);

    drafts.forEach((article, index) => {
      const row = within(rows[index] as HTMLElement);
      const context = row.getByText(`Draft for review · ${article.category}`);
      expect(context).toHaveAttribute('data-state', 'draft');
      expect(row.getByText(article.description)).toBeInTheDocument();
      expect(
        row.getByText('Prepared for editorial review · Proposed author: Muhammed Murshid'),
      ).toBeInTheDocument();

      const tags = within(row.getAllByRole('list')[0]).getAllByRole('listitem');
      expect(tags.map((tag) => tag.textContent)).toEqual(article.tags.slice(0, 3));

      // One link per row, named "Read article" and described by the title it opens.
      const links = row.getAllByRole('link');
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveAccessibleName('Read article');
      expect(links[0]).toHaveAttribute('href', `/blog/${article.slug}`);
      expect(links[0]).toHaveAccessibleDescription(article.title);
    });
  });

  it('shows a published article by its category alone', () => {
    render(<ArticleList articles={[published(drafts[0])]} />);

    const context = screen.getByText(drafts[0].category);
    expect(context).not.toHaveAttribute('data-state');
    expect(screen.getByText('Published by Muhammed Murshid')).toBeInTheDocument();
    expect(screen.queryByText(/Draft for review/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Prepared for editorial review/)).not.toBeInTheDocument();
  });

  it('says so, and points elsewhere, when nothing has been published', () => {
    render(<ArticleList articles={[]} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Articles are coming soon.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explore learning paths' })).toHaveAttribute(
      'href',
      '/learn',
    );
    expect(screen.getByRole('link', { name: 'View project case studies' })).toHaveAttribute(
      'href',
      '/projects',
    );
    expect(screen.queryByRole('link', { name: 'Read article' })).not.toBeInTheDocument();
  });
});

describe('an article', () => {
  const article = drafts[0];

  it('opens with the way back, what it is, and how long it takes to read', () => {
    render(<ArticleView article={article} />);

    expect(screen.getByRole('link', { name: 'All articles' })).toHaveAttribute('href', '/blog');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(article.title);
    expect(screen.getByText(article.description)).toBeInTheDocument();
    expect(screen.getByText(article.category)).toBeInTheDocument();
    expect(screen.getByText('Proposed author: Muhammed Murshid')).toBeInTheDocument();

    const status = screen.getByText('Draft for editorial review');
    expect(status).not.toHaveAttribute('data-state');

    const words = article.sections.reduce((sum, block) => {
      if ('text' in block) return sum + block.text.split(/\s+/).length;
      if ('items' in block) return sum + block.items.join(' ').split(/\s+/).length;
      return sum;
    }, 0);
    expect(screen.getByText(`${Math.max(1, Math.ceil(words / 220))} min read`)).toBeInTheDocument();
  });

  it('marks a published article as published', () => {
    render(<ArticleView article={published(article)} />);

    expect(screen.getByText('Published article')).toHaveAttribute('data-state', 'available');
    expect(screen.getByText('By Muhammed Murshid')).toBeInTheDocument();
    expect(screen.queryByText(/Proposed author/)).not.toBeInTheDocument();
    expect(screen.queryByText('Draft for editorial review')).not.toBeInTheDocument();
  });

  it('gives the direct answer before the article explains it', () => {
    render(<ArticleView article={article} />);

    const answer = screen.getByRole('complementary', { name: 'Direct answer' });
    expect(answer).toHaveTextContent(article.answer);
    const firstHeading = screen.getAllByRole('heading', { level: 2 })[0];
    expect(answer.compareDocumentPosition(firstHeading)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('lists its headings at the side, each linked to the heading it names', () => {
    render(<ArticleView article={article} />);

    const headings = article.sections.filter((block) => block.type === 'heading');
    const contents = within(screen.getByRole('navigation', { name: 'Article contents' }));
    const links = contents.getAllByRole('link');

    expect(links.map((link) => link.textContent)).toEqual(headings.map((block) => block.text));
    links.forEach((link, index) => {
      const target = document.getElementById(link.getAttribute('href')?.slice(1) ?? '');
      expect(target?.tagName).toBe('H2');
      expect(target).toHaveTextContent(headings[index].text);
    });
    expect(contents.getByRole('list')).toHaveProperty('tagName', 'OL');
  });

  it('keeps every kind of block: text, lists in their order, code and notes', () => {
    const { container } = render(<ArticleView article={article} />);
    const body = within(container.querySelector('article') as HTMLElement);

    for (const block of article.sections) {
      if (block.type === 'lead' || block.type === 'paragraph') {
        expect(body.getByText(block.text)).toBeInTheDocument();
      }
      if (block.type === 'list') {
        const list = body.getByText(block.items[0]).closest('ol, ul') as HTMLElement;
        expect(list.tagName).toBe(block.style === 'ordered' ? 'OL' : 'UL');
        expect(list).toHaveAttribute('role', 'list');
        expect(
          within(list)
            .getAllByRole('listitem')
            .map((item) => item.textContent),
        ).toEqual(block.items);
      }
      if (block.type === 'code') {
        const figure = body.getByText(block.label).closest('figure') as HTMLElement;
        expect(figure.querySelector('code')?.textContent).toBe(block.code);
      }
      if (block.type === 'callout') {
        const note = body.getByRole('heading', { level: 3, name: block.title }).closest('aside');
        expect(note).toHaveAttribute('data-tone', block.tone);
        expect(note).toHaveTextContent(block.text);
      }
    }
    expect(article.sections.map((block) => block.type)).toEqual(
      expect.arrayContaining(['lead', 'heading', 'paragraph', 'list', 'code', 'callout']),
    );
  });

  it('ends with questions, sources and where to go next, in that order', () => {
    render(<ArticleView article={article} />);

    const questions = screen.getByRole('region', { name: 'Frequently asked questions' });
    for (const faq of article.faqs) {
      expect(
        within(questions).getByRole('heading', { level: 3, name: faq.question }),
      ).toBeInTheDocument();
      expect(within(questions).getByText(faq.answer)).toBeInTheDocument();
    }
    expect(article.faqs.length).toBeGreaterThan(0);

    const sources = within(screen.getByRole('region', { name: 'References and further reading' }));
    expect(sources.getAllByRole('link')).toHaveLength(article.sources.length);
    for (const source of article.sources) {
      const link = sources.getByRole('link', { name: source.title });
      expect(link).toHaveAttribute('href', source.url);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(sources.getAllByText(source.publisher).length).toBeGreaterThan(0);
    }

    const onward = within(screen.getByRole('region', { name: 'Continue learning' }));
    for (const item of article.relatedLinks) {
      expect(onward.getByRole('link', { name: item.label })).toHaveAttribute('href', item.href);
    }
    expect(onward.getByRole('link', { name: 'About the author' })).toHaveAttribute(
      'href',
      '/about',
    );

    const closing = outline(document.body)
      .filter((line) => line.startsWith('H2 '))
      .slice(-5);
    expect(closing).toEqual([
      'H2 Frequently asked questions',
      'H2 References and further reading',
      'H2 Continue learning',
      'H2 On this page',
      'H2 Article details',
    ]);
  });

  it('leaves the questions out when an article has none', () => {
    render(<ArticleView article={{ ...article, faqs: [] }} />);

    expect(screen.queryByText('Frequently asked questions')).not.toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'References and further reading' }),
    ).toBeInTheDocument();
  });

  it('gives its dates and all of its tags at the side', () => {
    render(
      <ArticleView
        article={{
          ...article,
          publishedAt: '2026-03-05T23:30:00.000Z',
          updatedAt: '2026-11-19T00:10:00.000Z',
        }}
      />,
    );

    const details = within(
      screen.getByRole('heading', { level: 2, name: 'Article details' })
        .parentElement as HTMLElement,
    );
    // Dates are read in UTC, so they do not move with the reader's time zone.
    expect(details.getByText('Published: 5 Mar 2026')).toBeInTheDocument();
    expect(details.getByText('Updated: 19 Nov 2026')).toBeInTheDocument();
    expect(details.getAllByRole('listitem').map((tag) => tag.textContent)).toEqual(article.tags);
  });

  it('writes every sample of code with real line breaks', () => {
    for (const draft of drafts) {
      for (const block of draft.sections) {
        if (block.type !== 'code') continue;
        expect(block.code).toContain('\n');
        expect(block.code).not.toContain('\\n');
      }
    }
  });
});

describe('the article page', () => {
  it('shows a draft, and tells search engines only what a draft allows', async () => {
    const article = drafts[1];
    const params = Promise.resolve({ slug: article.slug });
    const { container } = render(await ArticlePage({ params }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(article.title);
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(container.querySelector('.page-hero')).toBeNull();

    const data = structuredData(container) as { '@type': string }[];
    expect(data.map((item) => item['@type'])).toEqual(['WebPage', 'BreadcrumbList']);

    const metadata = await generateMetadata({ params });
    expect(metadata.title).toBe(article.title);
    expect(metadata.description).toBe(article.description);
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe(`https://murshi.dev/blog/${article.slug}`);
  });

  it('has a page for each article and none for an address that is not one', async () => {
    expect(await generateStaticParams()).toEqual(drafts.map((article) => ({ slug: article.slug })));

    const params = Promise.resolve({ slug: 'no-such-article' });
    await expect(ArticlePage({ params })).rejects.toMatchObject({
      digest: expect.stringContaining('404'),
    });
    const metadata = await generateMetadata({ params });
    expect(metadata.title).toBe('Article not found');
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});

describe('the Resources page', () => {
  const titles = [
    'AI engineering',
    'Software engineering',
    'Data & machine learning',
    'Cloud & infrastructure',
    'Security & responsible engineering',
  ];

  it('opens in the shared look with a way to each collection', async () => {
    const { container } = render(await ResourcesPage());

    expect(container.querySelector('.page-hero')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Start with the source.');
    expect(
      screen.getByText(
        'A practical collection of official documentation and foundational references for building across AI, software, data, infrastructure and security. These links are starting points—not a substitute for understanding the underlying concepts.',
      ),
    ).toBeInTheDocument();

    const jump = within(
      screen.getByRole('navigation', { name: 'Official documentation and primary references' }),
    );
    const links = jump.getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(titles);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#ai-engineering',
      '#software-engineering',
      '#data-machine-learning',
      '#cloud-infrastructure',
      '#security-responsible-engineering',
    ]);
    links.forEach((link, index) => {
      const target = document.getElementById(link.getAttribute('href')?.slice(1) ?? '');
      expect(target).toBe(screen.getByRole('region', { name: titles[index] }));
    });
  });

  it('sets each collection beside its references, every one a safe outside link', async () => {
    render(await ResourcesPage());

    expect(outline().filter((line) => line.startsWith('H2 '))).toEqual(
      titles.map((title) => `H2 ${title}`),
    );

    const software = within(screen.getByRole('region', { name: 'Software engineering' }));
    expect(
      software.getByText(
        'Core web technologies, application frameworks and programming language references.',
      ),
    ).toBeInTheDocument();
    expect(
      software.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    ).toEqual([
      'MDN Web Docs',
      'React documentation',
      'TypeScript handbook',
      'Next.js documentation',
    ]);
    expect(
      software.getByText('Learn components, state, hooks and application patterns.'),
    ).toBeInTheDocument();

    const open = screen.getAllByRole('link', { name: /^Open official resource: / });
    expect(open).toHaveLength(16);
    for (const link of open) {
      expect(link).toHaveTextContent('Open official resource');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
    }
    expect(
      screen.getByRole('link', {
        name: 'Open official resource: NIST AI Risk Management Framework',
      }),
    ).toHaveAttribute('href', 'https://www.nist.gov/itl/ai-risk-management-framework');
  });

  it('groups references from the content system, each collection with its own address', async () => {
    const resource = (category: string, title: string, icon: CmsResource['icon']): CmsResource => ({
      slug: title.toLowerCase().replace(/\s+/g, '-'),
      title,
      summary: `${title} summary`,
      category,
      detail: `${title} detail`,
      url: `https://example.com/${encodeURIComponent(title)}`,
      icon,
    });
    vi.mocked(loadPublicResources).mockResolvedValueOnce([
      // A name that is itself the address a second "data-ai" would first be moved to.
      resource('Data AI 2', 'Fifth guide', 'Code2'),
      resource('Data & AI', 'First guide', 'Database'),
      resource('Cloud', 'Second guide', 'Cloud'),
      resource('Data & AI', 'Third guide', 'Database'),
      // A second name that gives the same address as "Data & AI".
      resource('Data AI', 'Fourth guide', 'BrainCircuit'),
      // And a third, so a copy of a copy is needed too.
      resource('data-ai', 'Seventh guide', 'Code2'),
      resource('!!!', 'Sixth guide', 'ShieldCheck'),
    ]);
    render(await ResourcesPage());

    const jump = within(
      screen.getByRole('navigation', { name: 'Official documentation and primary references' }),
    );
    const links = jump.getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'Data AI 2',
      'Data & AI',
      'Cloud',
      'Data AI',
      'data-ai',
      '!!!',
    ]);
    const addresses = links.map((link) => link.getAttribute('href'));
    expect(addresses).toEqual([
      '#data-ai-2',
      '#data-ai',
      '#cloud',
      '#data-ai-3',
      '#data-ai-4',
      '#collection',
    ]);
    for (const address of addresses) {
      expect(document.querySelectorAll(`[id="${address?.slice(1)}"]`)).toHaveLength(1);
    }
    const ids = [...document.querySelectorAll('[id]')].map((node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);

    const first = within(screen.getByRole('region', { name: 'Data & AI' }));
    expect(first.getByText('A curated collection of 2 official references.')).toBeInTheDocument();
    expect(
      first.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(['First guide', 'Third guide']);
    expect(first.getByText('Third guide detail')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Data AI' })).getByRole('link', {
        name: 'Open official resource: Fourth guide',
      }),
    ).toHaveAttribute('href', 'https://example.com/Fourth%20guide');
  });

  it('shows no empty list of links when the content system has no references', async () => {
    vi.mocked(loadPublicResources).mockResolvedValueOnce([]);
    render(await ResourcesPage());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Start with the source.');
    expect(screen.getByText('Official documentation and primary references')).toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByRole('navigation')).not.toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByRole('region')).not.toBeInTheDocument();
  });
});

describe('the About page', () => {
  it('opens with the name, then the journey, the skills and the editorial approach', async () => {
    render(await AboutPage());

    expect(outline().filter((heading) => /^H[12]/.test(heading))).toEqual([
      'H1 Muhammed Murshid',
      'H2 Journey',
      'H2 An engineering toolkit across the stack.',
      'H2 Editorial approach',
    ]);
    expect(screen.getByText(/My background combines computer science/)).toBeInTheDocument();
    expect(screen.getByText('Areas I’m interested in')).toBeInTheDocument();
    expect(
      screen.getByText(/The material on Murshi.dev focuses on practical engineering reasoning\./),
    ).toBeInTheDocument();
  });

  it('shows the photo and links each part of the page from the name card', async () => {
    render(await AboutPage());

    expect(screen.getByRole('img', { name: 'Muhammed Murshid' })).toBeInTheDocument();

    const links = within(screen.getByRole('navigation', { name: 'On this page' })).getAllByRole(
      'link',
    );
    expect(links.map((link) => link.textContent)).toEqual([
      'Introduction',
      'Journey',
      'Skills',
      'Editorial approach',
    ]);
    for (const link of links) {
      const id = (link.getAttribute('href') as string).slice(1);
      expect(document.getElementById(id)).toBeInTheDocument();
    }
  });

  it('links to the three profiles and to email', async () => {
    render(await AboutPage());

    const introduction = within(screen.getByRole('region', { name: 'Muhammed Murshid' }));
    for (const [name, href] of [
      ['LinkedIn', 'https://linkedin.com/in/murshidpp'],
      ['GitHub', 'https://github.com/murshi-xd'],
      ['LeetCode', 'https://leetcode.com/u/muhammedmurshidpp/'],
    ]) {
      const link = introduction.getByRole('link', { name });
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    expect(introduction.getByRole('link', { name: 'Email' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:/),
    );
  });

  it('sets out every role, qualification and skill', async () => {
    render(await AboutPage());

    for (const name of ['Professional journey', 'Academic background', 'Selected credentials']) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeInTheDocument();
    }
    const journey = within(screen.getByRole('region', { name: 'Journey' }));
    for (const item of profile.experience) {
      expect(journey.getAllByRole('heading', { level: 4, name: item.role })[0]).toBeVisible();
      expect(journey.getByText(item.description)).toBeInTheDocument();
    }
    for (const item of profile.education) {
      expect(screen.getByText(item.qualification)).toBeInTheDocument();
    }
    const skills = within(
      screen.getByRole('region', { name: 'An engineering toolkit across the stack.' }),
    );
    for (const group of profile.skillGroups) {
      expect(skills.getByRole('heading', { level: 3, name: group.title })).toBeInTheDocument();
      for (const skill of group.skills) expect(skills.getAllByText(skill)[0]).toBeInTheDocument();
    }
  });

  it('describes the author to search engines', async () => {
    const { container } = render(await AboutPage());

    expect(aboutMetadata.title).toBe('About Muhammed Murshid');
    expect(aboutMetadata.alternates?.canonical).toBe('https://murshi.dev/about');
    const data = structuredData(container) as Record<string, unknown>[];
    expect(data[0]).toMatchObject({
      '@type': 'ProfilePage',
      name: 'About Muhammed Murshid',
      mainEntity: { '@id': 'https://murshi.dev/#person' },
    });
    expect(data[1]).toMatchObject({
      mainEntityOfPage: { '@id': 'https://murshi.dev/about#webpage' },
    });
  });
});

describe('the cookie notice', () => {
  const parts = [
    'Your choice comes first',
    'What analytics is used for',
    'What information may be processed',
    'Chapter view counts',
    'Your controls and contact',
  ];

  it('sets each part out as a heading beside its text, in the same order', () => {
    const { container } = render(<CookiesPage />);

    expect(container.querySelector('.page-hero')).toBeNull();
    expect(outline()).toEqual([
      'H1 Cookie and analytics notice.',
      ...parts.map((part) => `H2 ${part}`),
    ]);
    expect(
      screen.getByText('How optional analytics works on Murshi.dev and how you can control it.'),
    ).toBeInTheDocument();

    const counts = parts.map(
      (part) => screen.getByRole('region', { name: part }).querySelectorAll('p').length,
    );
    expect(counts).toEqual([2, 2, 2, 2, 3]);
    expect(
      within(screen.getByRole('region', { name: parts[1] })).getByText(
        /does not intentionally enable advertising, remarketing or personalised-advertising features/,
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: parts[4] })).getByText(
        /It is not a complete privacy notice for every form of personal-data processing on the website\./,
      ),
    ).toBeInTheDocument();
  });

  it('offers the cookie settings where the choice is explained, dressed as a button', () => {
    render(<CookiesPage />);

    const choice = within(screen.getByRole('region', { name: parts[0] }));
    const settings = choice.getByRole('button', { name: 'Cookie settings' });
    expect(settings).toHaveClass('brand-button', 'brand-button--secondary');
    expect(settings).toHaveAttribute('type', 'button');
    // The footer leads here rather than holding a second control.
    expect(screen.getAllByRole('button', { name: 'Cookie settings' })).toHaveLength(1);
    expect(
      within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Cookies' }),
    ).toHaveAttribute('href', '/cookies');
  });

  it('gives the contact address as a link inside a readable sentence', () => {
    render(<CookiesPage />);

    const contact = within(screen.getByRole('region', { name: parts[4] }));
    const address = contact.getByRole('link', { name: 'muhammedmurshidpp0@gmail.com' });
    expect(address).toHaveAttribute('href', 'mailto:muhammedmurshidpp0@gmail.com');
    expect(address.closest('p')?.textContent).toBe(
      'For questions about this notice or a privacy request, contact Muhammed Murshid at muhammedmurshidpp0@gmail.com.',
    );
  });
});

describe('the pages for when something is missing or broken', () => {
  it('says a page was not found and offers two ways on', () => {
    const { container } = render(<NotFound />);

    expect(outline()).toEqual(['H1 This page isn’t part of the system.']);
    expect(
      screen.getByText(
        'The address may be incorrect, or the page may have moved. Head back to the homepage and continue from there.',
      ),
    ).toBeInTheDocument();
    const ways = within(screen.getByRole('main')).getAllByRole('link');
    expect(ways.map((link) => [link.textContent?.trim(), link.getAttribute('href')])).toEqual([
      ['Go home', '/'],
      ['Explore learning', '/learn'],
    ]);
    expect(ways[0]).toHaveClass('brand-button--primary');
    expect(ways[1]).toHaveClass('brand-button--secondary');
    expect(container.querySelector('main svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('says a page could not load, with a retry that is the main action', () => {
    const retry = vi.fn();
    render(<ErrorPage error={new Error('secret detail')} retry={retry} />);

    expect(outline()).toEqual(['H1 This page couldn’t load.']);
    expect(
      screen.getByText(
        'The problem is on our side and may be temporary. Try again, or head back to the homepage.',
      ),
    ).toBeInTheDocument();

    const again = screen.getByRole('button', { name: 'Try again' });
    expect(again).toHaveClass('brand-button', 'brand-button--primary');
    expect(again).toHaveAttribute('type', 'button');
    fireEvent.click(again);
    expect(retry).toHaveBeenCalledTimes(1);
    expect(retry).toHaveBeenCalledWith();

    const home = within(screen.getByRole('main')).getByRole('link', { name: 'Go home' });
    expect(home).toHaveAttribute('href', '/');
    expect(home).toHaveClass('brand-button--secondary');
    expect(screen.queryByText(/secret detail/)).not.toBeInTheDocument();
  });
});

describe('the shared button', () => {
  it('is a plain button in the main dress unless told otherwise', () => {
    render(<Button>Save</Button>);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.className).toBe('brand-button brand-button--primary');
  });

  it('takes another dress, another type and whatever else a button takes', () => {
    const press = vi.fn();
    render(
      <Button variant="secondary" type="submit" className="wide" onClick={press} disabled={false}>
        Send
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Send' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button.className).toBe('brand-button brand-button--secondary wide');
    fireEvent.click(button);
    expect(press).toHaveBeenCalledTimes(1);

    cleanup();
    render(<Button variant="ghost">Quiet</Button>);
    expect(screen.getByRole('button', { name: 'Quiet' })).toHaveClass('brand-button--ghost');
  });

  it('lets the cookie settings control be dressed where it is used', () => {
    render(<CookieSettingsButton className="brand-button" />);
    expect(screen.getByRole('button', { name: 'Cookie settings' }).className).toBe('brand-button');
  });
});
