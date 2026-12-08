import type { MetadataRoute } from 'next';
import {
  authors,
  blogs,
  comparisons,
  getArticlesByAuthor,
  guides,
  reviews,
  siteConfig,
  tools,
} from '@/data';
import { dispatches } from '@/data/dispatches';
import { canonicalUrl, socialImageUrl } from '@/data/site.config';

export const dynamic = 'force-static';

function maxIsoDate(dates: string[], fallback = '2026-12-03'): string {
  const valid = dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  if (valid.length === 0) return fallback;
  return valid.reduce((latest, current) => (current > latest ? current : latest));
}

function collectSitemapImages(assetPaths: Array<string | undefined>): string[] | undefined {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of assetPaths) {
    if (!raw) continue;
    const trimmed = raw.trim();
    if (
      !trimmed ||
      trimmed === '/og-editorial.png' ||
      trimmed === '/og-editorial.svg' ||
      trimmed === '/logo-512.png' ||
      trimmed.startsWith('/images/guragear/') ||
      trimmed.includes('/images/guragear/')
    ) {
      continue;
    }
    const resolved = socialImageUrl(trimmed);
    // Strict XML-safety guard: omit any URL containing unescaped XML delimiters or query ampersands
    if (/[&<>'"]/.test(resolved) || seen.has(resolved)) {
      continue;
    }
    seen.add(resolved);
    out.push(resolved);
  }
  return out.length > 0 ? out : undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const latestGuideUpdate = maxIsoDate(guides.map((g) => g.updatedAt));
  const latestReviewUpdate = maxIsoDate(reviews.map((r) => r.updatedAt));
  const latestCompareUpdate = maxIsoDate(comparisons.map((c) => c.updatedAt));
  const latestBlogUpdate = maxIsoDate(blogs.map((b) => b.updatedAt));
  const latestToolUpdate = maxIsoDate(tools.map((t) => t.updatedAt));
  const latestDispatchUpdate = maxIsoDate(dispatches.map((d) => d.publishedAt));
  const latestSiteUpdate = maxIsoDate([
    latestGuideUpdate,
    latestReviewUpdate,
    latestCompareUpdate,
    latestBlogUpdate,
    latestToolUpdate,
    latestDispatchUpdate,
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: canonicalUrl('/'), lastModified: latestSiteUpdate, changeFrequency: 'daily', priority: 1.0 },
    { url: canonicalUrl('/guides'), lastModified: latestGuideUpdate, changeFrequency: 'weekly', priority: 0.9 },
    { url: canonicalUrl('/reviews'), lastModified: latestReviewUpdate, changeFrequency: 'weekly', priority: 0.9 },
    { url: canonicalUrl('/tools'), lastModified: latestToolUpdate, changeFrequency: 'weekly', priority: 0.88 },
    { url: canonicalUrl('/compare'), lastModified: latestCompareUpdate, changeFrequency: 'weekly', priority: 0.85 },
    { url: canonicalUrl('/blog'), lastModified: latestBlogUpdate, changeFrequency: 'weekly', priority: 0.8 },
    { url: canonicalUrl('/dispatch'), lastModified: latestDispatchUpdate, changeFrequency: 'weekly', priority: 0.7 },
    { url: canonicalUrl('/about'), lastModified: '2026-12-03', changeFrequency: 'monthly', priority: 0.6 },
    { url: canonicalUrl('/editorial-standards'), lastModified: '2026-12-03', changeFrequency: 'monthly', priority: 0.7 },
    { url: canonicalUrl('/affiliate-disclosure'), lastModified: '2026-12-04', changeFrequency: 'monthly', priority: 0.6 },
    { url: canonicalUrl('/media-kit'), lastModified: '2026-12-04', changeFrequency: 'monthly', priority: 0.6 },
    { url: canonicalUrl('/contact'), lastModified: '2026-12-02', changeFrequency: 'monthly', priority: 0.5 },
    { url: canonicalUrl('/privacy'), lastModified: '2026-12-04', changeFrequency: 'monthly', priority: 0.4 },
    { url: canonicalUrl('/terms'), lastModified: '2026-12-02', changeFrequency: 'monthly', priority: 0.4 },
  ];

  const pillarRoutes: MetadataRoute.Sitemap = siteConfig.pillars.map((p) => {
    const pillarDates = [
      ...guides.filter((g) => g.pillar === p.slug).map((g) => g.updatedAt),
      ...reviews.filter((r) => r.pillar === p.slug).map((r) => r.updatedAt),
      ...comparisons.filter((c) => c.pillar === p.slug).map((c) => c.updatedAt),
      ...blogs.filter((b) => b.pillar === p.slug).map((b) => b.updatedAt),
      ...tools.filter((t) => t.pillar === p.slug).map((t) => t.updatedAt),
    ];
    return {
      url: canonicalUrl(`/topics/${p.slug}`),
      lastModified: maxIsoDate(pillarDates, latestSiteUpdate),
      changeFrequency: 'weekly',
      priority: 0.85,
    };
  });

  const authorRoutes: MetadataRoute.Sitemap = authors.map((a) => {
    const { authored } = getArticlesByAuthor(a.slug);
    return {
      url: canonicalUrl(`/author/${a.slug}`),
      lastModified: maxIsoDate(
        authored.map((item) => item.updatedAt),
        latestSiteUpdate,
      ),
      changeFrequency: 'monthly',
      priority: 0.65,
    };
  });

  const guideRoutes: MetadataRoute.Sitemap = guides.map((g) => {
    const images = collectSitemapImages([
      g.heroImageUrl,
      ...g.products.flatMap((p) => [
        p.imageUrl,
        ...(p.galleryImages?.map((s) => s.url) ?? []),
        ...(p.motionReelSlides?.map((s) => s.url) ?? []),
        p.officialVideoEmbed?.posterUrl,
      ]),
    ]);
    return {
      url: canonicalUrl(`/guides/${g.slug}`),
      lastModified: g.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.95,
      ...(images ? { images } : {}),
    };
  });

  const reviewRoutes: MetadataRoute.Sitemap = reviews.map((r) => {
    const p = r.product;
    const images = collectSitemapImages([
      p.imageUrl,
      ...(p.galleryImages?.map((s) => s.url) ?? []),
      ...(p.motionReelSlides?.map((s) => s.url) ?? []),
      p.officialVideoEmbed?.posterUrl,
    ]);
    return {
      url: canonicalUrl(`/reviews/${r.slug}`),
      lastModified: r.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.92,
      ...(images ? { images } : {}),
    };
  });

  const compareRoutes: MetadataRoute.Sitemap = comparisons.map((c) => {
    const images = collectSitemapImages([
      c.contenderA.imageUrl,
      c.contenderB.imageUrl,
    ]);
    return {
      url: canonicalUrl(`/compare/${c.slug}`),
      lastModified: c.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.85,
      ...(images ? { images } : {}),
    };
  });

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((b) => {
    const images = collectSitemapImages([b.heroImageUrl]);
    return {
      url: canonicalUrl(`/blog/${b.slug}`),
      lastModified: b.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.75,
      ...(images ? { images } : {}),
    };
  });

  const toolRoutes: MetadataRoute.Sitemap = tools.map((t) => {
    const images = collectSitemapImages([t.heroImageUrl]);
    return {
      url: canonicalUrl(`/tools/${t.slug}`),
      lastModified: t.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.9,
      ...(images ? { images } : {}),
    };
  });

  const dispatchRoutes: MetadataRoute.Sitemap = dispatches.map((d) => ({
    url: canonicalUrl(`/dispatch/${d.slug}`),
    lastModified: d.publishedAt,
    changeFrequency: 'monthly',
    priority: 0.65,
  }));

  return [
    ...staticRoutes,
    ...pillarRoutes,
    ...authorRoutes,
    ...guideRoutes,
    ...reviewRoutes,
    ...toolRoutes,
    ...compareRoutes,
    ...blogRoutes,
    ...dispatchRoutes,
  ];
}
