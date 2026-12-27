import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPublicCmsEntries } from '@/lib/cms';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('getPublicCmsEntries', () => {
  it('returns null when Supabase is not configured, preserving local-first development', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', '');

    await expect(getPublicCmsEntries('article')).resolves.toBeNull();
  });

  it('uses the publishable key to read a validated CMS content collection', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');

    const record = {
      id: 'b8cb536b-dc61-4df7-9aa1-3f5b818cc1f2',
      content_type: 'article',
      slug: 'published-article',
      title: 'Published article',
      summary: 'A short summary.',
      description: 'A clear article description.',
      status: 'published',
      parent_id: null,
      content: { answer: 'A direct answer.', sections: [] },
      seo: { title: 'Published article' },
      tags: ['engineering'],
      sort_order: 0,
      published_at: '2026-12-27T00:00:00.000Z',
      created_at: '2026-12-27T00:00:00.000Z',
      updated_at: '2026-12-27T00:00:00.000Z',
    };

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([record]), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await getPublicCmsEntries('article');

    expect(result).toHaveLength(1);
    expect(result?.[0].slug).toBe('published-article');
    expect(fetchMock).toHaveBeenCalledOnce();

    const [requestUrl, options] = fetchMock.mock.calls[0] as [
      URL,
      RequestInit & { next: { revalidate: number } },
    ];
    expect(requestUrl.toString()).toContain('/rest/v1/content_entries?');
    expect(requestUrl.searchParams.get('content_type')).toBe('eq.article');
    expect(options.headers).toMatchObject({
      apikey: 'sb_publishable_test_key',
    });
    expect(options.headers).not.toHaveProperty('Authorization');
    expect(options.next.revalidate).toBe(60);
  });

  it('fails closed when a configured CMS request fails', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('unavailable', { status: 503 })));

    await expect(getPublicCmsEntries('article')).rejects.toThrow(
      'Supabase CMS read failed with status 503.',
    );
  });
});
