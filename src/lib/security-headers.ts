import { EMBEDDABLE_HOSTS } from './embeddable-sources';

const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Inline scripts and styles stay allowed because nonces would force every page to
 * render per request and lose static caching. The Google hosts serve the
 * consent-gated Tag Manager container and its preview mode.
 */
const contentSecurityPolicy = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-inline'",
    // Shiki highlights lesson code with WebAssembly.
    "'wasm-unsafe-eval'",
    // React needs eval for debugging in development only.
    ...(isDevelopment ? ["'unsafe-eval'"] : []),
    'https://*.googletagmanager.com',
    'https://tagmanager.google.com',
  ],
  'style-src': [
    "'self'",
    "'unsafe-inline'",
    'https://*.googletagmanager.com',
    'https://tagmanager.google.com',
    'https://fonts.googleapis.com',
  ],
  'img-src': [
    "'self'",
    'data:',
    'blob:',
    'https://*.googletagmanager.com',
    'https://*.google-analytics.com',
    'https://ssl.gstatic.com',
    'https://www.gstatic.com',
  ],
  'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
  'connect-src': [
    "'self'",
    ...(isDevelopment ? ['ws:'] : []),
    'https://*.googletagmanager.com',
    'https://*.google-analytics.com',
    'https://*.analytics.google.com',
  ],
  // Reference pages opened in the reading panel. Only sites that allow framing are listed.
  'frame-src': ["'self'", ...EMBEDDABLE_HOSTS.map((host) => `https://${host}`)],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
};

export const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: Object.entries(contentSecurityPolicy)
      .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
      .join('; '),
  },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
