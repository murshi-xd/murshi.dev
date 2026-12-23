import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://murshi.dev'),
  title: { default: 'Murshi.dev — Think like an engineer. Build with AI.', template: '%s | Murshi.dev' },
  description: 'Understand systems. Make decisions. Build intelligent technology. Engineering education by Muhammed Murshid.',
  applicationName: 'Murshi.dev',
  openGraph: { type: 'website', url: 'https://murshi.dev', siteName: 'Murshi.dev', title: 'Murshi.dev — Think like an engineer. Build with AI.', description: 'Understand systems. Make decisions. Build intelligent technology. Engineering education by Muhammed Murshid.' },
  twitter: { card: 'summary_large_image', title: 'Murshi.dev — Think like an engineer. Build with AI.', description: 'Understand systems. Make decisions. Build intelligent technology.' },
  alternates: { canonical: '/' },
  icons: { icon: '/portfolio/favicon.png', apple: '/portfolio/favicon-256.png' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#10151f' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
