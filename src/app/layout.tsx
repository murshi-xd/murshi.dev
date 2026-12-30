import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { siteStructuredData, serializeJsonLd } from '@/lib/site';
import { AnalyticsConsentProvider } from '@/components/analytics/AnalyticsConsentProvider';

const spaceGrotesk = Space_Grotesk({ variable: '--font-space-grotesk', subsets: ['latin'], display: 'swap' });
const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' });
const jetBrainsMono = JetBrains_Mono({ variable: '--font-jetbrains-mono', subsets: ['latin'], display: 'swap' });

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL('https://murshi.dev'),
  title: { default: 'Muhammed Murshid | Software Engineer · Applied AI', template: '%s | Murshi.dev' },
  description: 'Muhammed Murshid is a software engineer working across applied AI, healthcare technology, full-stack applications and cloud systems. Think like an engineer. Build with AI.',
  applicationName: 'Murshi.dev',
  ...(googleVerification || bingVerification ? {
    verification: {
      ...(googleVerification ? { google: googleVerification } : {}),
      ...(bingVerification ? { other: { 'msvalidate.01': bingVerification } } : {}),
    },
  } : {}),
  openGraph: { type: 'website', url: 'https://murshi.dev', siteName: 'Murshi.dev', title: 'Muhammed Murshid | Software Engineer · Applied AI', description: 'Muhammed Murshid is a software engineer working across applied AI, healthcare technology, full-stack applications and cloud systems. Think like an engineer. Build with AI.' },
  twitter: { card: 'summary_large_image', title: 'Muhammed Murshid | Software Engineer · Applied AI', description: 'Software engineering, applied AI, healthcare technology and production systems. Think like an engineer. Build with AI.' },
  alternates: { canonical: '/' },
  icons: { icon: '/portfolio/favicon.png', apple: '/portfolio/favicon-256.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#10151f' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body className={`${spaceGrotesk.variable} ${inter.variable} ${jetBrainsMono.variable}`}>
        <script id="google-consent-defaults" dangerouslySetInnerHTML={{ __html: `
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function() { window.dataLayer.push(arguments); };
          window.gtag('consent', 'default', {
            analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
          });
        ` }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteStructuredData) }} />
        <AnalyticsConsentProvider>{children}</AnalyticsConsentProvider>
      </body>
    </html>
  );
}
