import type { NextConfig } from 'next';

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
  experimental: {
    optimizePackageImports: ['@once-ui-system/core'],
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
