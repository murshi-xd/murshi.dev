const assertions = {
  'categories:performance': ['warn', { minScore: 0.65 }],
  'categories:accessibility': ['warn', { minScore: 0.9 }],
  'categories:best-practices': ['warn', { minScore: 0.9 }],
  'categories:seo': ['warn', { minScore: 0.95 }],
  // These insights vary with Next.js shared chunks and route-specific CSS.
  // Keep them visible without making a single unused resource fail the full audit.
  'unused-css-rules': 'warn',
  'unused-javascript': 'warn'
};

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm run start -- --hostname 127.0.0.1',
      startServerUrl: 'http://127.0.0.1:3000/',
      startServerReadyPattern: 'Ready in',
      numberOfRuns: 1,
      url: [
        'http://127.0.0.1:3000/',
        'http://127.0.0.1:3000/learn',
        'http://127.0.0.1:3000/blog',
        'http://127.0.0.1:3000/projects',
        'http://127.0.0.1:3000/resources',
        'http://127.0.0.1:3000/about',
        'http://127.0.0.1:3000/cookies'
      ]
    },
    assert: {
      assertMatrix: [
        { matchingUrlPattern: '^(?!.*/blog$).*$', preset: 'lighthouse:recommended', assertions },
        {
          // This build has no database, so the blog is empty and asks not to be indexed.
          // tests/SearchDiscovery.test.ts checks that an article makes it indexable.
          matchingUrlPattern: '.*/blog$',
          preset: 'lighthouse:recommended',
          assertions: { ...assertions, 'is-crawlable': 'off' }
        }
      ]
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' }
  }
};
