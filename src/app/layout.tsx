import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { siteStructuredData, serializeJsonLd } from '@/lib/site';
import { AnalyticsConsentProvider } from '@/components/analytics/AnalyticsConsentProvider';

const geist = Geist({ variable: '--font-geist', subsets: ['latin'], display: 'swap' });
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL('https://murshi.dev'),
  title: {
    default: 'Muhammed Murshid | Software Engineer · Applied AI',
    template: '%s | Murshi.dev',
  },
  description:
    'Muhammed Murshid is a lead software engineer building AI systems, healthcare software and cloud platforms. Read case studies, results and lessons.',
  applicationName: 'Murshi.dev',
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { 'msvalidate.01': bingVerification } } : {}),
        },
      }
    : {}),
  openGraph: {
    type: 'website',
    url: 'https://murshi.dev',
    siteName: 'Murshi.dev',
    title: 'Muhammed Murshid | Software Engineer · Applied AI',
    description:
      'Muhammed Murshid is a lead software engineer building AI systems, healthcare software and cloud platforms. Read case studies, results and lessons.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Muhammed Murshid | Software Engineer · Applied AI',
    description:
      'Software engineering, applied AI, healthcare technology and production systems. Think like an engineer. Build with AI.',
  },
  alternates: { canonical: '/' },
  icons: { icon: '/portfolio/favicon.png', apple: '/portfolio/favicon-256.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#090b10' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The attribute has Next open a new page at its top at once; only jumps within a page glide.
    <html
      lang="en-GB"
      className={`${geist.variable} ${geistMono.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <script
          id="google-consent-defaults"
          dangerouslySetInnerHTML={{
            __html: `
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function() { window.dataLayer.push(arguments); };
          window.gtag('consent', 'default', {
            analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
          });
        `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteStructuredData) }}
        />
        <AnalyticsConsentProvider>{children}</AnalyticsConsentProvider>
      </body>
    </html>
  );
}
