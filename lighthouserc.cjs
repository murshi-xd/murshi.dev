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
        'http://127.0.0.1:3000/author/muhammed-murshid',
        'http://127.0.0.1:3000/blog/reliable-llm-application-architecture',
        'http://127.0.0.1:3000/courses/production-ready-llm-systems'
      ]
    },
    assert: {
      preset: 'lighthouse:recommended',
      assertions: {
        'categories:performance': ['warn', { minScore: 0.65 }],
        'categories:accessibility': ['warn', { minScore: 0.9 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.95 }]
      }
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' }
  }
};
