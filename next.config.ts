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
  poweredByHeader: false,
  reactStrictMode: true,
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
