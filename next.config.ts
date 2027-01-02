import type { NextConfig } from 'next';
import { securityHeaders } from './src/lib/security-headers';

function getLessonMediaHostname(): string | undefined {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!projectUrl) return undefined;

  try {
    const url = new URL(projectUrl);
    return url.protocol === 'https:' ? url.hostname : undefined;
  } catch {
    return undefined;
  }
}

const lessonMediaHostname = getLessonMediaHostname();

const nextConfig: NextConfig = {
  // Development only: keep Next's badge off the bottom menu.
  devIndicators: { position: 'top-right' },
  poweredByHeader: false,
  reactStrictMode: true,
  // The original portfolio is kept in the repository, but visitors and search engines get the new site.
  async redirects() {
    return [
      ...['/portfolio', '/portfolio/index.html'].map((source) => ({
        source,
        destination: '/',
        permanent: true,
      })),
      // The homepage ends with the ways to get in touch.
      { source: '/contact', destination: '/#contact', permanent: true },
      // A project that is no longer shown.
      { source: '/projects/pizza-sales-analytics', destination: '/projects', permanent: true },
    ];
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
  images: {
    remotePatterns: lessonMediaHostname
      ? [{
          protocol: 'https',
          hostname: lessonMediaHostname,
          pathname: '/storage/v1/object/public/lesson-media/**',
        }]
      : [],
  },
};

export default nextConfig;
