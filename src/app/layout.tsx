import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import {
  Inter,
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';
import { isNoindexDeploy, siteConfig, withBasePath } from '@/data/site.config';
import { AffiliateAttributionBridge } from '@/components/attribution/AffiliateAttributionBridge';

const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.origin),
  applicationName: siteConfig.name,
  title: {
    default: siteConfig.seoTitle,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.seoDescription,
  openGraph: {
    locale: 'en_US',
    siteName: siteConfig.name,
  },
  referrer: 'strict-origin-when-cross-origin',
  ...(process.env.NEXT_PUBLIC_PINTEREST_VERIFY
    ? {
        other: {
          'p:domain_verify': process.env.NEXT_PUBLIC_PINTEREST_VERIFY,
        },
      }
    : {}),
  icons: {
    icon: [
      {
        url: withBasePath('/favicon.ico'),
        sizes: '48x48',
        type: 'image/x-icon',
      },
      {
        url: withBasePath('/favicon-48x48.png'),
        sizes: '48x48',
        type: 'image/png',
      },
      {
        url: withBasePath('/icon-192.png'),
        sizes: '192x192',
        type: 'image/png',
      },
      {
        url: withBasePath('/icon.svg'),
        type: 'image/svg+xml',
      },
    ],
    apple: [
      {
        url: withBasePath('/apple-touch-icon.png'),
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  },
  robots: isNoindexDeploy
    ? {
        index: false,
        follow: false,
        googleBot: {
          index: false,
          follow: false,
        },
      }
    : {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-US"
      className={`${newsreader.variable} ${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--color-ink)]">
        <AffiliateAttributionBridge />
        {children}
        {process.env.VERCEL === '1' && !isNoindexDeploy ? <Analytics /> : null}
      </body>
    </html>
  );
}
