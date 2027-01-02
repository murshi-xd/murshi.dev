import { describe, expect, it, vi } from 'vitest';
import nextConfig from '../next.config';
import { generateMetadata as blogMetadata } from '@/app/blog/page';
import { generateMetadata as courseMetadata } from '@/app/courses/[slug]/page';
import { metadata as homeMetadata } from '@/app/layout';
import { GET as getFullGuide } from '@/app/llms-full.txt/route';
import { GET as getGuide } from '@/app/llms.txt/route';
import { generateMetadata as projectMetadata } from '@/app/projects/[slug]/page';
import sitemap from '@/app/sitemap';
import { getArticlesForReview } from '@/content/articles';
import { getCaseStudyProjects } from '@/content/projects';
import { personStructuredData } from '@/lib/site';

vi.mock('next/font/google', () => ({
  Geist: () => ({ variable: '' }),
  Geist_Mono: () => ({ variable: '' }),
}));

const studies = getCaseStudyProjects();

describe('the guides for AI assistants', () => {
  it('link to every case study in both guides, and give its limits in the full one', async () => {
    const response = await getGuide();
    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    const short = await response.text();
    const full = await (await getFullGuide()).text();

    expect(short).toMatch(/^# Murshi\.dev\n\n> /);
    for (const { slug, caseStudy } of studies) {
      expect(short).toContain(`(https://murshi.dev/projects/${slug})`);
      expect(full).toContain(`https://murshi.dev/projects/${slug}`);
      for (const limit of caseStudy!.limitations) expect(full).toContain(limit);
    }
  });

  it('leave out drafts, empty sections and addresses that only redirect', async () => {
    for (const text of [await (await getGuide()).text(), await (await getFullGuide()).text()]) {
      for (const { slug } of getArticlesForReview()) expect(text).not.toContain(slug);
      expect(text).not.toMatch(/## Articles|\/courses\)|\/author\/|undefined|\[object/);
    }
  });
});

describe('search results', () => {
  it('describe every case study in a line that fits, with a preview image of its own', async () => {
    for (const { slug } of studies) {
      const metadata = await projectMetadata({ params: Promise.resolve({ slug }) });
      expect(metadata.description!.length, slug).toBeLessThanOrEqual(160);
      expect(metadata.openGraph?.images).toMatchObject([
        { url: `https://murshi.dev/projects/${slug}/opengraph-image` },
      ]);
    }
    expect(homeMetadata.description!.length).toBeLessThanOrEqual(160);
  });

  it('leave out the blog while it is empty, and say when each case study changed', async () => {
    expect((await blogMetadata()).robots).toEqual({ index: false, follow: true });
    const entries = await sitemap();
    expect(entries.map(({ url }) => url)).not.toContain('https://murshi.dev/blog');
    for (const { slug } of studies) {
      const entry = entries.find(({ url }) => url === `https://murshi.dev/projects/${slug}`);
      expect(entry?.lastModified, slug).toBeInstanceOf(Date);
    }
  });

  it('keep a course in development out, but follow its links to published lessons', async () => {
    const metadata = await courseMetadata({ params: Promise.resolve({ slug: 'ai-engineering' }) });
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it('send the old portfolio page to the homepage for good', async () => {
    expect(await nextConfig.redirects?.()).toContainEqual({
      source: '/portfolio/index.html',
      destination: '/',
      permanent: true,
    });
  });

  it('describe the author as the About page does', () => {
    expect(personStructuredData).toMatchObject({
      jobTitle: 'Lead Software Engineer',
      worksFor: { name: 'Saha Care' },
      image: 'https://murshi.dev/portfolio/muhammed-murshid.jpg',
    });
  });
});
