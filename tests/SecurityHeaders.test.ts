import { describe, expect, it } from 'vitest';
import { EMBEDDABLE_HOSTS } from '@/lib/embeddable-sources';
import nextConfig from '../next.config';

describe('security headers', () => {
  it('applies to every route and blocks framing and eval', async () => {
    const rules = await nextConfig.headers?.();
    expect(rules).toHaveLength(1);
    expect(rules?.[0].source).toBe('/(.*)');

    const headers = Object.fromEntries(
      rules?.[0].headers.map(({ key, value }) => [key, value]) ?? [],
    );
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    expect(headers['Content-Security-Policy']).not.toContain("'unsafe-eval'");
  });

  it('lets only the listed reference sites be shown in a frame', async () => {
    const rules = await nextConfig.headers?.();
    const policy = rules?.[0].headers.find(({ key }) => key === 'Content-Security-Policy')?.value;
    const frames = policy?.split('; ').find((rule) => rule.startsWith('frame-src '));
    expect(frames?.split(' ').slice(1)).toEqual([
      "'self'",
      ...EMBEDDABLE_HOSTS.map((host) => `https://${host}`),
    ]);
    expect(frames).not.toContain('*');
  });
});
