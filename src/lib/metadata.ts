import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  openGraphType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
};

export function createPageMetadata({
  title, description, path, image = '/opengraph-image', openGraphType = 'website',
  publishedTime, modifiedTime, authors, tags,
}: PageMetadataInput): Metadata {
  const fullTitle = title + ' | Murshi.dev';
  const canonicalUrl = new URL(path, SITE_URL).toString();
  const imageUrl = new URL(image, SITE_URL).toString();
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: openGraphType,
      url: canonicalUrl,
      siteName: 'Murshi.dev',
      title: fullTitle,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title + ' — Murshi.dev' }],
      ...(openGraphType === 'article' ? { publishedTime, modifiedTime, authors, tags } : {}),
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [imageUrl] },
  };
}
