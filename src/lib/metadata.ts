import type { Metadata } from 'next';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import {
  canonicalUrl,
  isNoindexDeploy,
  siteConfig,
  socialImageUrl,
} from '@/data/site.config';

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'article';
  locale?: 'en-US' | 'en-GB';
  imagePath?: string;
  additionalImagePaths?: Array<{ path: string; alt?: string }>;
  imageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

/**
 * Add any UK-regional (`en-GB` / GBP `£`) route slugs here so `buildPageMetadata`
 * automatically emits `hreflang="en-GB"` + `og:locale="en_GB"`.
 */
const UK_REGIONAL_SLUGS = new Set<string>([]);

export function isUkRegionalSlug(slug: string): boolean {
  return UK_REGIONAL_SLUGS.has(slug);
}

/**
 * Centralized SEO, Canonical, OpenGraph & Twitter Card Builder:
 * Prevents Next.js shallow `openGraph` object replacement from dropping
 * `og:site_name`, `og:title`, `og:description`, or `og:image` on child routes.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  ogType = 'website',
  locale = 'en-US',
  imagePath = '/og-editorial.png',
  additionalImagePaths = [],
  imageAlt,
  publishedTime,
  modifiedTime,
}: PageMetadataOptions): Metadata {
  const pageCanonical = canonicalUrl(path);
  const resolvedOgImage = socialImageUrl(imagePath);
  const dims = IMAGE_DIMENSIONS[imagePath] ?? { width: 1200, height: 630 };
  const fallbackBannerUrl = socialImageUrl('/og-editorial.png');
  const seenUrls = new Set<string>([resolvedOgImage]);
  const extraImages = additionalImagePaths.flatMap((entry) => {
    const url = socialImageUrl(entry.path);
    if (seenUrls.has(url)) return [];
    seenUrls.add(url);
    const extraDims = IMAGE_DIMENSIONS[entry.path] ?? { width: 1200, height: 900 };
    return [
      {
        url,
        width: extraDims.width,
        height: extraDims.height,
        alt: entry.alt ?? imageAlt ?? title,
      },
    ];
  });
  const hasWideImage =
    dims.width >= 1200 || extraImages.some((img) => img.width >= 1200);
  const ogImages = [
    {
      url: resolvedOgImage,
      width: dims.width,
      height: dims.height,
      alt: imageAlt ?? title,
    },
    ...extraImages,
    ...(!hasWideImage && !seenUrls.has(fallbackBannerUrl)
      ? [
          {
            url: fallbackBannerUrl,
            width: 1200,
            height: 630,
            alt: siteConfig.name,
          },
        ]
      : []),
  ];

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: pageCanonical,
      types: {
        'application/rss+xml': [
          {
            url: canonicalUrl('/feed.xml'),
            title: `${siteConfig.name} RSS Feed`,
          },
        ],
      },
      languages:
        locale === 'en-GB'
          ? {
              'en-GB': pageCanonical,
              'en-US': pageCanonical,
              'x-default': pageCanonical,
            }
          : {
              'en-US': pageCanonical,
              'x-default': pageCanonical,
            },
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
    openGraph: {
      type: ogType,
      locale: locale === 'en-GB' ? 'en_GB' : 'en_US',
      ...(locale === 'en-GB' ? { alternateLocale: ['en_US'] } : {}),
      siteName: siteConfig.name,
      title,
      description,
      url: pageCanonical,
      ...(ogType === 'article' && publishedTime ? { publishedTime } : {}),
      ...(ogType === 'article' && modifiedTime ? { modifiedTime } : {}),
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [dims.width >= 1200 ? resolvedOgImage : fallbackBannerUrl],
    },
  };
}
