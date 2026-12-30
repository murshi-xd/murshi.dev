import type { Metadata, Viewport } from "next";
import { ThemeInit } from "@once-ui-system/core";
import { Providers } from "@/components/providers/Providers";
import { AnalyticsConsentProvider } from "@/components/analytics/AnalyticsConsentProvider";
import { fonts, style, dataStyle } from "@/once-ui.config";
import { siteStructuredData, serializeJsonLd } from "@/lib/site";
import "./globals.css";

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL("https://murshi.dev"),
  title: {
    default: "Muhammed Murshid | Software Engineer · Applied AI",
    template: "%s | Murshi.dev",
  },
  description:
    "Muhammed Murshid is a software engineer working across applied AI, healthcare technology, full-stack applications and cloud systems. Think like an engineer. Build with AI.",
  applicationName: "Murshi.dev",
  ...(googleVerification || bingVerification ? {
    verification: {
      ...(googleVerification ? { google: googleVerification } : {}),
      ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
    },
  } : {}),
  openGraph: {
    type: "website",
    url: "https://murshi.dev",
    siteName: "Murshi.dev",
    title: "Muhammed Murshid | Software Engineer · Applied AI",
    description:
      "Muhammed Murshid is a software engineer working across applied AI, healthcare technology, full-stack applications and cloud systems. Think like an engineer. Build with AI.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muhammed Murshid | Software Engineer · Applied AI",
    description:
      "Software engineering, applied AI, healthcare technology and production systems. Think like an engineer. Build with AI.",
  },
  alternates: { canonical: "/" },
  icons: { icon: "/portfolio/favicon.png", apple: "/portfolio/favicon-256.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10151f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
      className={`${fonts.heading.variable} ${fonts.body.variable} ${fonts.label.variable} ${fonts.code.variable}`}
    >
      <head>
        <ThemeInit config={style} dataStyle={dataStyle} />
      </head>
      <body>
        <script
          id="google-consent-defaults"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              window.gtag = window.gtag || function() { window.dataLayer.push(arguments); };
              window.gtag('consent', 'default', {
                analytics_storage: 'denied',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied'
              });
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteStructuredData) }}
        />
        <Providers>
          <AnalyticsConsentProvider>{children}</AnalyticsConsentProvider>
        </Providers>
      </body>
    </html>
  );
}
