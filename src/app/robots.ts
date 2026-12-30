import type { MetadataRoute } from 'next';

const publicCrawlerRules: MetadataRoute.Robots['rules'] = [
  {
    userAgent: '*',
    allow: '/',
    disallow: ['/api/'],
  },
  {
    userAgent: [
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'Claude-User',
      'PerplexityBot',
      'Google-Extended',
      'Applebot-Extended',
    ],
    allow: '/',
    disallow: ['/api/'],
  },
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: publicCrawlerRules,
    sitemap: 'https://murshi.dev/sitemap.xml',
    host: 'https://murshi.dev',
  };
}
