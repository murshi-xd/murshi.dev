import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://murshi.dev'),
  title: { default: 'Muhammed Murshid | Software Engineer · Applied AI', template: '%s | Murshi.dev' },
  description: 'Muhammed Murshid is a software engineer working across applied AI, healthcare technology, full-stack applications and cloud systems. Think like an engineer. Build with AI.',
  applicationName: 'Murshi.dev',
  openGraph: {
    type: 'website',
    url: 'https://murshi.dev',
    siteName: 'Murshi.dev',
    title: 'Muhammed Murshid | Software Engineer · Applied AI',
    description: 'Muhammed Murshid is a software engineer working across applied AI, healthcare technology, full-stack applications and cloud systems. Think like an engineer. Build with AI.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Muhammed Murshid | Software Engineer · Applied AI',
    description: 'Software engineering, applied AI, healthcare technology and production systems. Think like an engineer. Build with AI.',
  },
  alternates: { canonical: '/' },
  icons: { icon: '/portfolio/favicon.png', apple: '/portfolio/favicon-256.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#10151f' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
