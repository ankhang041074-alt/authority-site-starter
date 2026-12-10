import {
  authors,
  blogs,
  comparisons,
  guides,
  reviews,
  siteConfig,
  tools,
} from '@/data';
import { dispatches } from '@/data/dispatches';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import { canonicalUrl, socialImageUrl } from '@/data/site.config';

export const dynamic = 'force-static';

interface RssFeedItem {
  title: string;
  url: string;
  description: string;
  isoDate: string;
  category: string;
  authorName: string;
  imagePath?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822Utc(isoDate: string): string {
  const safeIso = /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : '2026-12-03';
  return new Date(`${safeIso}T12:00:00Z`).toUTCString();
}

function resolveAuthorName(authorSlug?: string): string {
  const matched = authors.find((a) => a.slug === authorSlug);
  return matched ? `${siteConfig.contactEmail} (${matched.name})` : `${siteConfig.contactEmail} (${siteConfig.name})`;
}

function resolveMimeType(assetPath: string): string {
  const lower = assetPath.toLowerCase();
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return 'image/webp';
}

export async function GET(): Promise<Response> {
  const feedUrl = canonicalUrl('/feed.xml');
  const homeUrl = canonicalUrl('/');

  const items: RssFeedItem[] = [
    ...guides.map((g) => ({
      title: g.title,
      url: canonicalUrl(`/guides/${g.slug}`),
      description: g.seoDescription,
      isoDate: g.updatedAt,
      category: 'Buying Guides',
      authorName: resolveAuthorName(g.authorSlug),
      imagePath: g.heroImageUrl ?? g.products[0]?.imageUrl,
    })),
    ...reviews.map((r) => ({
      title: r.title,
      url: canonicalUrl(`/reviews/${r.slug}`),
      description: r.seoDescription,
      isoDate: r.updatedAt,
      category: 'Product Reviews',
      authorName: resolveAuthorName(r.authorSlug),
      imagePath: r.product.imageUrl,
    })),
    ...comparisons.map((c) => ({
      title: c.title,
      url: canonicalUrl(`/compare/${c.slug}`),
      description: c.seoDescription,
      isoDate: c.updatedAt,
      category: 'Comparisons',
      authorName: resolveAuthorName(c.authorSlug),
      imagePath: c.contenderA.imageUrl ?? c.contenderB.imageUrl,
    })),
    ...blogs.map((b) => ({
      title: b.title,
      url: canonicalUrl(`/blog/${b.slug}`),
      description: b.seoDescription,
      isoDate: b.updatedAt,
      category: 'Evidence & Troubleshooting',
      authorName: resolveAuthorName(b.authorSlug),
      imagePath: b.heroImageUrl,
    })),
    ...tools.map((t) => ({
      title: t.title,
      url: canonicalUrl(`/tools/${t.slug}`),
      description: t.seoDescription,
      isoDate: t.updatedAt,
      category: 'Interactive Buyer Tools',
      authorName: resolveAuthorName(t.authorSlug),
      imagePath: t.heroImageUrl,
    })),
    ...dispatches.map((d) => ({
      title: d.subject,
      url: canonicalUrl(`/dispatch/${d.slug}`),
      description: d.seoDescription,
      isoDate: d.publishedAt,
      category: 'Deal Dispatches',
      authorName: `${siteConfig.contactEmail} (${d.deskName})`,
    })),
  ].sort((a, b) => b.isoDate.localeCompare(a.isoDate) || a.url.localeCompare(b.url));

  const latestIso = items[0]?.isoDate ?? '2026-12-03';

  const itemsXml = items
    .map((item) => {
      const dims = item.imagePath ? IMAGE_DIMENSIONS[item.imagePath] : undefined;
      const imageUrl =
        item.imagePath && (!dims || dims.width >= 1200)
          ? socialImageUrl(item.imagePath)
          : socialImageUrl('/og-editorial.png');
      const resolvedDims =
        item.imagePath && dims && dims.width >= 1200
          ? dims
          : { width: 1200, height: 630 };
      const mimeType = resolveMimeType(
        item.imagePath && dims && dims.width >= 1200 ? item.imagePath : '/og-editorial.png',
      );

      return [
        '    <item>',
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.url)}</guid>`,
        `      <pubDate>${escapeXml(toRfc822Utc(item.isoDate))}</pubDate>`,
        `      <category>${escapeXml(item.category)}</category>`,
        `      <author>${escapeXml(item.authorName)}</author>`,
        `      <description>${escapeXml(item.description)}</description>`,
        `      <media:content url="${escapeXml(imageUrl)}" medium="image" type="${mimeType}" width="${resolvedDims.width}" height="${resolvedDims.height}" />`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">',
    '  <channel>',
    `    <title>${escapeXml(siteConfig.name)}</title>`,
    `    <link>${escapeXml(homeUrl)}</link>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(siteConfig.seoDescription)}</description>`,
    '    <language>en-us</language>',
    `    <lastBuildDate>${escapeXml(toRfc822Utc(latestIso))}</lastBuildDate>`,
    '    <ttl>60</ttl>',
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900, stale-while-revalidate=3600',
    },
  });
}
