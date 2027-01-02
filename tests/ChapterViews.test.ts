// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/content/cms-readers', () => ({
  loadPublicLessonBySlug: vi.fn(async (_course: string, lesson: string) =>
    lesson === 'one' ? { status: 'published' } : null,
  ),
}));

import { POST } from '@/app/api/views/route';
import { visitorCode } from '@/lib/chapter-views';

const BROWSER = 'Mozilla/5.0 (Macintosh) Safari/605.1.15';

function view(
  headers: Record<string, string> = {},
  body: unknown = { course: 'c', lesson: 'one' },
) {
  return POST(
    new Request('https://murshi.dev/api/views', {
      method: 'POST',
      headers: {
        origin: 'https://murshi.dev',
        host: 'murshi.dev',
        'user-agent': BROWSER,
        'x-forwarded-for': '203.0.113.7',
        ...headers,
      },
      body: JSON.stringify(body),
    }),
  );
}

function database() {
  vi.stubEnv('VIEW_COUNTER_SECRET', 'test-secret');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'test-key');
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('chapter view counter', () => {
  it('records a view without sending the IP address or browser type', async () => {
    const fetch = database();
    expect((await view()).status).toBe(204);
    expect(fetch).toHaveBeenCalledOnce();
    const sent = String(fetch.mock.calls[0][1].body);
    expect(sent).not.toContain('203.0.113.7');
    expect(sent).not.toContain('Safari');
    expect(JSON.parse(sent)).toMatchObject({ p_course: 'c', p_lesson: 'one' });
  });

  it('gives a visitor a different code each day', () => {
    const today = visitorCode('s', '2027-01-02', '203.0.113.7', BROWSER);
    expect(today).toMatch(/^[0-9a-f]{64}$/);
    expect(visitorCode('s', '2027-01-02', '203.0.113.7', BROWSER)).toBe(today);
    expect(visitorCode('s', '2027-01-03', '203.0.113.7', BROWSER)).not.toBe(today);
  });

  it.each([
    ['another site', { origin: 'https://example.com' }, undefined],
    ['a bot', { 'user-agent': 'Googlebot/2.1' }, undefined],
    ['a chapter that cannot be read', {}, { course: 'c', lesson: 'nope' }],
    ['a malformed body', {}, { course: '../x', lesson: 'one' }],
  ])('counts nothing for %s', async (_name, headers, body) => {
    const fetch = database();
    expect((await view(headers, body)).status).toBe(204);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('counts nothing where no secret is set', async () => {
    const fetch = database();
    vi.stubEnv('VIEW_COUNTER_SECRET', '');
    await view();
    expect(fetch).not.toHaveBeenCalled();
  });
});
