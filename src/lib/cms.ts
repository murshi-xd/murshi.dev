import 'server-only';

import { z } from 'zod';

export const cmsContentTypes = [
  'article',
  'learning_path',
  'course',
  'lesson',
  'project',
  'resource',
  'profile',
] as const;

const cmsEntrySchema = z.object({
  id: z.string().uuid(),
  content_type: z.enum(cmsContentTypes),
  slug: z.string(),
  title: z.string(),
  summary: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  status: z.enum(['planned', 'draft', 'review', 'published', 'archived', 'in_development']),
  parent_id: z.string().uuid().nullable().optional(),
  content: z.record(z.string(), z.unknown()),
  seo: z.record(z.string(), z.unknown()).default({}),
  tags: z.array(z.string()).default([]),
  sort_order: z.number().int().default(0),
  published_at: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type CmsContentType = (typeof cmsContentTypes)[number];
export type CmsEntry = z.infer<typeof cmsEntrySchema>;

/**
 * Server-only reader for the public CMS surface.
 * RLS remains the source of truth: this client uses only a publishable key and
 * never requests private drafts or privileged write access.
 *
 * null means no CMS environment is configured, allowing a local-first fallback.
 * A configured-but-failing CMS request throws instead of silently serving stale
 * local draft content.
 */
export async function getPublicCmsEntries(
  contentType: CmsContentType,
  slug?: string,
): Promise<CmsEntry[] | null> {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!projectUrl && !publishableKey) return null;
  if (!projectUrl || !publishableKey) {
    throw new Error('Supabase CMS configuration is incomplete.');
  }

  const endpoint = new URL('/rest/v1/content_entries', projectUrl);
  endpoint.searchParams.set(
    'select',
    'id,content_type,slug,title,summary,description,status,parent_id,content,seo,tags,sort_order,published_at,created_at,updated_at',
  );
  endpoint.searchParams.set('content_type', `eq.${contentType}`);
  if (slug) endpoint.searchParams.set('slug', `eq.${slug}`);
  endpoint.searchParams.set('order', 'sort_order.asc,created_at.asc');

  const response = await fetch(endpoint, {
    headers: {
      apikey: publishableKey,
      Accept: 'application/json',
    },
    next: {
      revalidate: 60,
      tags: ['cms-content', `cms-content:${contentType}`],
    },
  });

  if (!response.ok) {
    throw new Error(`Supabase CMS read failed with status ${response.status}.`);
  }

  return cmsEntrySchema.array().parse(await response.json());
}
