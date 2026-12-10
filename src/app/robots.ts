import type { MetadataRoute } from 'next';
import { isNoindexDeploy, siteConfig, withBasePath } from '@/data/site.config';

export const dynamic = 'force-static';

function uniquePaths(paths: string[]): string[] {
  return Array.from(new Set(paths));
}

/**
 * ROBOTS.TXT — PREVIEW NOINDEX LOCK vs. ROOT-DOMAIN PRODUCTION ACCESS:
 * - Preview / subpath builds (`NEXT_PUBLIC_BASE_PATH` set, `NEXT_PUBLIC_NOINDEX=true`, or `VERCEL_ENV=preview`)
 *   disallow `/` completely.
 * - Root-domain production allows `/`, `/_next/static/`, `/llms.txt`, `/llms-full.txt`, and `/agents.md`
 *   for search & AI answer engines while leaving `?utm_*` and `?ref=*` crawlable for canonical consolidation.
 */
export default function robots(): MetadataRoute.Robots {
  if (isNoindexDeploy) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    };
  }

  const sharedAllow = uniquePaths([
    '/',
    '/_next/static/',
    withBasePath('/_next/static/'),
    withBasePath('/llms.txt'),
    withBasePath('/llms-full.txt'),
    withBasePath('/agents.md'),
    withBasePath('/feed.xml'),
  ]);

  const sharedDisallow = uniquePaths([
    '/api/',
    '/drafts/',
    withBasePath('/api/'),
    withBasePath('/drafts/'),
    '/*?pillar=*',
  ]);

  return {
    rules: [
      {
        userAgent: '*',
        allow: sharedAllow,
        disallow: sharedDisallow,
      },
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'msnbot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'GPTBot',
          'Claude-SearchBot',
          'ClaudeBot',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
          'DuckAssistBot',
        ],
        allow: sharedAllow,
        disallow: sharedDisallow,
      },
    ],
    sitemap: `${siteConfig.domain}/sitemap.xml`,
  };
}
