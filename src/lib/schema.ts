import { getAuthorBySlug, getPillarBySlug, siteConfig } from '@/data';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import { canonicalUrl, socialImageUrl } from '@/data/site.config';
import { cleanBrandName, formatProductDisplayName } from '@/lib/product-name';
import type {
  AuthorProfile,
  BlogArticle,
  ClinicalStudyCard,
  CompareArticle,
  CompareContender,
  FaqItem,
  GuideArticle,
  InteractiveToolArticle,
  ReviewArticle,
} from '@/types/editorial';

const DEFAULT_EDITORIAL_IMAGE = socialImageUrl('/og-editorial.png');
const ORGANIZATION_LOGO_IMAGE = socialImageUrl('/logo-512.png');

function resolveArticleSchemaImages(
  url?: string,
  extraUrls: Array<string | undefined> = [],
): string[] {
  const candidates = [url, ...extraUrls].filter((u): u is string => Boolean(u));
  if (candidates.length === 0) return [DEFAULT_EDITORIAL_IMAGE];
  const seen = new Set<string>();
  const resolved: string[] = [];
  let hasWideImage = false;
  for (const raw of candidates) {
    const abs = socialImageUrl(raw);
    if (seen.has(abs)) continue;
    seen.add(abs);
    resolved.push(abs);
    const dims = IMAGE_DIMENSIONS[raw];
    if (!dims || dims.width >= 1200 || raw === '/og-editorial.png') {
      hasWideImage = true;
    }
  }
  if (!hasWideImage && !seen.has(DEFAULT_EDITORIAL_IMAGE)) {
    resolved.push(DEFAULT_EDITORIAL_IMAGE);
  }
  return resolved;
}

function resolveArticleCitations(
  study?: ClinicalStudyCard,
): string | string[] | undefined {
  if (!study) return undefined;
  const seen = new Set<string>([study.pubmedUrl]);
  const list = [study.pubmedUrl];
  for (const extra of study.additionalCitations ?? []) {
    if (extra && !seen.has(extra)) {
      seen.add(extra);
      list.push(extra);
    }
  }
  return list.length === 1 ? list[0] : list;
}

function resolveOptionalProductImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (
    url.endsWith('/og-editorial.png') ||
    url.endsWith('/og-editorial.svg') ||
    url.endsWith('/logo-512.png')
  ) {
    return undefined;
  }
  return socialImageUrl(url);
}

function buildPublisherNode() {
  const homeUrl = canonicalUrl('/');
  return {
    '@type': 'Organization',
    '@id': `${homeUrl}#organization`,
    name: siteConfig.name,
    url: homeUrl,
    logo: {
      '@type': 'ImageObject',
      url: ORGANIZATION_LOGO_IMAGE,
      width: 512,
      height: 512,
    },
  };
}

function buildAuthorNode(author: AuthorProfile) {
  const isOrg = author.entityType === 'Organization';
  const homeUrl = canonicalUrl('/');
  const authorUrl = canonicalUrl(`/author/${author.slug}`);
  return {
    '@type': isOrg ? 'Organization' : 'Person',
    '@id': `${authorUrl}#entity`,
    name: author.name,
    ...(isOrg ? {} : { jobTitle: author.role }),
    description: `${author.role} — ${author.credentials}. ${author.shortBio}`,
    url: authorUrl,
    knowsAbout: author.specialties,
    ...(isOrg
      ? {
          parentOrganization: { '@id': `${homeUrl}#organization` },
          publishingPrinciples: canonicalUrl('/editorial-standards'),
        }
      : {
          alumniOf: author.education.map((edu) => ({
            '@type': 'EducationalOrganization',
            name: edu,
          })),
        }),
  };
}

function parseNumericScore(rawScore: string | number | undefined, fallback = 9.0): number {
  if (typeof rawScore === 'number' && Number.isFinite(rawScore)) {
    return Math.min(10, Math.max(1, Number(rawScore.toFixed(1))));
  }
  if (typeof rawScore === 'string') {
    const match = rawScore.match(/(\d+(?:\.\d+)?)/);
    if (match) {
      const val = parseFloat(match[1]);
      if (Number.isFinite(val)) {
        return Math.min(10, Math.max(1, Number(val.toFixed(1))));
      }
    }
  }
  return fallback;
}

function buildPositiveNegativeNotes(pros: string[], cons: string[]) {
  return {
    ...(pros.length > 0
      ? {
          positiveNotes: {
            '@type': 'ItemList',
            itemListElement: pros.map((pro, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: pro,
            })),
          },
        }
      : {}),
    ...(cons.length > 0
      ? {
          negativeNotes: {
            '@type': 'ItemList',
            itemListElement: cons.map((con, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: con,
            })),
          },
        }
      : {}),
  };
}

export function buildOrganizationJsonLd() {
  const homeUrl = canonicalUrl('/');
  const joinedBrandName = siteConfig.name.replace(/\s+/g, '');
  const bareHostname = siteConfig.origin.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
  const brandAlternateNames = Array.from(
    new Set(
      [joinedBrandName, bareHostname, siteConfig.wordmark].filter(
        (value) => Boolean(value) && value !== siteConfig.name,
      ),
    ),
  );
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${homeUrl}#organization`,
        name: siteConfig.name,
        alternateName: brandAlternateNames,
        url: homeUrl,
        slogan: siteConfig.mastheadOriginLine,
        description: siteConfig.heroSubcopy,
        image: DEFAULT_EDITORIAL_IMAGE,
        logo: {
          '@type': 'ImageObject',
          url: ORGANIZATION_LOGO_IMAGE,
          width: 512,
          height: 512,
        },
        email: siteConfig.contactEmail,
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'US',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'editorial',
            email: siteConfig.contactEmail,
            url: canonicalUrl('/contact'),
            availableLanguage: 'en-US',
          },
          {
            '@type': 'ContactPoint',
            contactType: 'partnerships',
            email: siteConfig.partnershipsEmail,
            url: canonicalUrl('/media-kit'),
            availableLanguage: 'en-US',
          },
        ],
        knowsAbout: [
          'Certificate of Analysis (COA) Heavy-Metal Screening',
          'Supplement Facts, Potency Assays & Cost-per-Dose Unit Economics',
          'Technical Consumer Hardware & Compatibility Specifications',
          'Off-Grid Power, Battery Sizing & 5-Year Total Cost of Ownership Math',
          'Interactive Consumer Engineering & Unit-Economics Calculators',
          'NCBI PubMed Primary Clinical Literature Verification',
        ],
        keywords:
          'independent product reviews, COA audits, buying guides, cost per dose, 5-year ownership cost, hardware compatibility gates, interactive buyer calculators',
        publishingPrinciples: canonicalUrl('/editorial-standards'),
      },
      {
        '@type': 'WebSite',
        '@id': `${homeUrl}#website`,
        url: homeUrl,
        name: siteConfig.name,
        alternateName: brandAlternateNames,
        inLanguage: 'en-US',
        publisher: { '@id': `${homeUrl}#organization` },
      },
    ],
  };
}

export function buildHomeCollectionJsonLd(
  items: Array<{ title: string; path: string }>,
) {
  const homeUrl = canonicalUrl('/');
  const pageUrl = siteConfig.basePath ? homeUrl : siteConfig.origin;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${homeUrl}#homepage`,
        url: pageUrl,
        name: siteConfig.seoTitle,
        description: siteConfig.seoDescription,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${homeUrl}#website` },
        about: { '@id': `${homeUrl}#organization` },
        publisher: { '@id': `${homeUrl}#organization` },
      },
      {
        '@type': 'ItemList',
        '@id': `${homeUrl}#flagship-guides`,
        name: `${siteConfig.name} Flagship Buying Guides`,
        numberOfItems: items.length,
        itemListElement: items.map((entry, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: entry.title,
          url: canonicalUrl(entry.path),
        })),
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function buildCollectionPageJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  breadcrumbs: Array<{ name: string; path: string }>;
  items?: Array<{ title: string; path: string }>;
}) {
  const homeUrl = canonicalUrl('/');
  const pageCanonical = canonicalUrl(opts.path);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'CollectionPage',
      '@id': `${pageCanonical}#collection`,
      url: pageCanonical,
      name: opts.title,
      description: opts.description,
      inLanguage: 'en-US',
      isPartOf: { '@id': `${homeUrl}#website` },
      publisher: buildPublisherNode(),
    },
    buildBreadcrumbJsonLd(opts.breadcrumbs),
  ];

  if (opts.items && opts.items.length > 0) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${pageCanonical}#itemlist`,
      name: opts.title,
      numberOfItems: opts.items.length,
      itemListElement: opts.items.map((entry, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: entry.title,
        url: canonicalUrl(entry.path),
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildWebPageJsonLd(opts: {
  pageType?: 'WebPage' | 'AboutPage' | 'ContactPage';
  title: string;
  description: string;
  path: string;
  breadcrumbs: Array<{ name: string; path: string }>;
}) {
  const homeUrl = canonicalUrl('/');
  const pageCanonical = canonicalUrl(opts.path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': opts.pageType ?? 'WebPage',
        '@id': `${pageCanonical}#webpage`,
        url: pageCanonical,
        name: opts.title,
        description: opts.description,
        inLanguage: 'en-US',
        isPartOf: { '@id': `${homeUrl}#website` },
        publisher: buildPublisherNode(),
      },
      buildBreadcrumbJsonLd(opts.breadcrumbs),
    ],
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildGuideJsonLd(guide: GuideArticle) {
  const author = getAuthorBySlug(guide.authorSlug);
  const reviewer =
    guide.reviewerSlug && guide.reviewerSlug !== guide.authorSlug
      ? getAuthorBySlug(guide.reviewerSlug)
      : undefined;
  const pillar = getPillarBySlug(guide.pillar);
  const canonical = canonicalUrl(`/guides/${guide.slug}`);
  const authorNode = author
    ? buildAuthorNode(author)
    : { '@type': 'Organization', name: siteConfig.name };
  const authorRef: Record<string, unknown> =
    '@id' in authorNode && authorNode['@id']
      ? { '@id': authorNode['@id'] }
      : authorNode;
  const reviewerNode = reviewer ? buildAuthorNode(reviewer) : undefined;
  const reviewerRef: Record<string, unknown> | undefined =
    reviewerNode && '@id' in reviewerNode && reviewerNode['@id']
      ? { '@id': reviewerNode['@id'] }
      : reviewerNode;
  const citation = resolveArticleCitations(guide.studyFinding);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${canonical}#article`,
      headline: guide.title,
      description: guide.seoDescription,
      inLanguage: 'en-US',
      image: resolveArticleSchemaImages(guide.heroImageUrl),
      datePublished: guide.publishedAt,
      dateModified: guide.updatedAt,
      mainEntityOfPage: canonical,
      articleSection: pillar?.name ?? guide.pillar,
      author: authorNode,
      ...(reviewerNode ? { reviewedBy: reviewerNode } : {}),
      publisher: buildPublisherNode(),
      ...(citation ? { citation } : {}),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: pillar?.name ?? 'Guides', path: `/topics/${guide.pillar}` },
      { name: guide.title, path: `/guides/${guide.slug}` },
    ]),
    {
      '@type': 'ItemList',
      '@id': `${canonical}#itemlist`,
      name: guide.title,
      numberOfItems: guide.products.length,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: guide.products.map((p) => {
        const ratingValue = parseNumericScore(p.overallScore, 8.6);
        const dedicatedProductImage = resolveOptionalProductImageUrl(p.imageUrl);
        const fullReviewBody = [p.whyWeLikeIt, ...(p.editorialParagraphs ?? [])]
          .filter(Boolean)
          .join(' ');
        return {
          '@type': 'ListItem',
          position: p.rank,
          item: {
            '@type': 'Product',
            name: formatProductDisplayName(p.brand, p.name),
            ...(dedicatedProductImage ? { image: dedicatedProductImage } : {}),
            ...(p.sku ? { sku: p.sku } : {}),
            ...(p.mpn ? { mpn: p.mpn } : {}),
            brand: { '@type': 'Brand', name: cleanBrandName(p.brand) },
            description: p.subtitle,
            url: `${canonical}#product-${p.id}`,
            review: {
              '@type': 'Review',
              author: authorRef,
              ...(reviewerRef ? { reviewedBy: reviewerRef } : {}),
              datePublished: guide.publishedAt,
              dateModified: guide.updatedAt,
              reviewBody: fullReviewBody,
              reviewRating: {
                '@type': 'Rating',
                ratingValue,
                bestRating: 10,
                worstRating: 1,
              },
              ...buildPositiveNegativeNotes(p.pros, p.cons),
            },
          },
        };
      }),
    },
  ];

  if (guide.faqs.length > 0) {
    graph.push(buildFaqJsonLd(guide.faqs));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function buildCompareContenderProduct(
  contender: CompareContender,
  prosCons: { pros: string[]; cons: string[] },
  canonical: string,
  anchorFragment: string,
  compare: CompareArticle,
  authorNode: Record<string, unknown>,
  reviewerRef?: Record<string, unknown>,
) {
  const dedicatedContenderImage = resolveOptionalProductImageUrl(contender.imageUrl);
  const cleanBrand = cleanBrandName(contender.brand);
  return {
    '@type': 'Product',
    name: formatProductDisplayName(cleanBrand, contender.name),
    ...(dedicatedContenderImage ? { image: dedicatedContenderImage } : {}),
    ...(contender.sku ? { sku: contender.sku } : {}),
    ...(contender.mpn ? { mpn: contender.mpn } : {}),
    brand: { '@type': 'Brand', name: cleanBrand },
    description: contender.tagline,
    review: {
      '@type': 'Review',
      author: authorNode,
      ...(reviewerRef ? { reviewedBy: reviewerRef } : {}),
      datePublished: compare.publishedAt,
      dateModified: compare.updatedAt,
      reviewBody: contender.tagline,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: parseNumericScore(contender.labScore, 8.6),
        bestRating: 10,
        worstRating: 1,
      },
      ...buildPositiveNegativeNotes(prosCons.pros, prosCons.cons),
    },
    url: `${canonical}${anchorFragment}`,
  };
}

export function buildCompareJsonLd(compare: CompareArticle) {
  const author = getAuthorBySlug(compare.authorSlug);
  const reviewer =
    compare.reviewerSlug && compare.reviewerSlug !== compare.authorSlug
      ? getAuthorBySlug(compare.reviewerSlug)
      : undefined;
  const pillar = getPillarBySlug(compare.pillar);
  const canonical = canonicalUrl(`/compare/${compare.slug}`);
  const authorNode = author
    ? buildAuthorNode(author)
    : { '@type': 'Organization', name: siteConfig.name };
  const authorRef: Record<string, unknown> =
    '@id' in authorNode && authorNode['@id']
      ? { '@id': authorNode['@id'] }
      : authorNode;
  const reviewerNode = reviewer ? buildAuthorNode(reviewer) : undefined;
  const reviewerRef: Record<string, unknown> | undefined =
    reviewerNode && '@id' in reviewerNode && reviewerNode['@id']
      ? { '@id': reviewerNode['@id'] }
      : reviewerNode;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${canonical}#article`,
      headline: compare.title,
      description: compare.seoDescription,
      inLanguage: 'en-US',
      image: resolveArticleSchemaImages(compare.contenderA.imageUrl, [
        compare.contenderB.imageUrl,
      ]),
      datePublished: compare.publishedAt,
      dateModified: compare.updatedAt,
      mainEntityOfPage: canonical,
      articleSection: pillar?.name ?? compare.pillar,
      author: authorNode,
      ...(reviewerNode ? { reviewedBy: reviewerNode } : {}),
      publisher: buildPublisherNode(),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Compare', path: '/compare' },
      { name: compare.title, path: `/compare/${compare.slug}` },
    ]),
    {
      '@type': 'ItemList',
      '@id': `${canonical}#itemlist`,
      name: compare.title,
      numberOfItems: 2,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          item: buildCompareContenderProduct(
            compare.contenderA,
            compare.prosCons.contenderA,
            canonical,
            '#contender-a',
            compare,
            authorRef,
            reviewerRef,
          ),
        },
        {
          '@type': 'ListItem',
          position: 2,
          item: buildCompareContenderProduct(
            compare.contenderB,
            compare.prosCons.contenderB,
            canonical,
            '#contender-b',
            compare,
            authorRef,
            reviewerRef,
          ),
        },
      ],
    },
  ];

  if (compare.faqs.length > 0) {
    graph.push(buildFaqJsonLd(compare.faqs));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildReviewJsonLd(review: ReviewArticle) {
  const author = getAuthorBySlug(review.authorSlug);
  const reviewer =
    review.reviewerSlug && review.reviewerSlug !== review.authorSlug
      ? getAuthorBySlug(review.reviewerSlug)
      : undefined;
  const pillar = getPillarBySlug(review.pillar);
  const canonical = canonicalUrl(`/reviews/${review.slug}`);
  const productIdRef = `${canonical}#product`;
  const authorNode = author
    ? buildAuthorNode(author)
    : { '@type': 'Organization', name: siteConfig.name };
  const authorRef: Record<string, unknown> =
    '@id' in authorNode && authorNode['@id']
      ? { '@id': authorNode['@id'] }
      : authorNode;
  const reviewerNode = reviewer ? buildAuthorNode(reviewer) : undefined;
  const reviewerRef: Record<string, unknown> | undefined =
    reviewerNode && '@id' in reviewerNode && reviewerNode['@id']
      ? { '@id': reviewerNode['@id'] }
      : reviewerNode;
  const citation = resolveArticleCitations(review.studyFinding);
  const p = review.product;
  const dedicatedProductImage = resolveOptionalProductImageUrl(p.imageUrl);
  const ratingValue = parseNumericScore(p.overallScore, 8.6);
  const fullReviewBody = [
    review.executiveVerdict.headline,
    review.executiveVerdict.rationale,
    p.whyWeLikeIt,
    ...(p.editorialParagraphs ?? []),
  ]
    .filter(Boolean)
    .join(' ');
  const productName = formatProductDisplayName(p.brand, p.name);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Product',
      '@id': productIdRef,
      name: productName,
      ...(dedicatedProductImage ? { image: dedicatedProductImage } : {}),
      ...(p.sku ? { sku: p.sku } : {}),
      ...(p.mpn ? { mpn: p.mpn } : {}),
      brand: { '@type': 'Brand', name: cleanBrandName(p.brand) },
      description: p.subtitle,
      url: canonical,
      review: {
        '@type': 'Review',
        name: review.title,
        author: authorRef,
        ...(reviewerRef ? { reviewedBy: reviewerRef } : {}),
        datePublished: review.publishedAt,
        dateModified: review.updatedAt,
        reviewBody: fullReviewBody,
        reviewRating: {
          '@type': 'Rating',
          ratingValue,
          bestRating: 10,
          worstRating: 1,
        },
        ...buildPositiveNegativeNotes(p.pros, p.cons),
      },
    },
    {
      '@type': 'Article',
      '@id': `${canonical}#article`,
      about: { '@id': productIdRef },
      headline: review.title,
      description: review.seoDescription,
      inLanguage: 'en-US',
      image: resolveArticleSchemaImages(
        p.imageUrl,
        p.galleryImages?.map((slide) => slide.url) ?? [],
      ),
      datePublished: review.publishedAt,
      dateModified: review.updatedAt,
      mainEntityOfPage: canonical,
      articleSection: pillar?.name ?? review.pillar,
      author: authorNode,
      ...(reviewerNode ? { reviewedBy: reviewerNode } : {}),
      publisher: buildPublisherNode(),
      ...(citation ? { citation } : {}),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Reviews', path: '/reviews' },
      { name: review.title, path: `/reviews/${review.slug}` },
    ]),
  ];

  if (review.faqs.length > 0) {
    graph.push(buildFaqJsonLd(review.faqs));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildBlogJsonLd(blog: BlogArticle) {
  const author = getAuthorBySlug(blog.authorSlug);
  const reviewer =
    blog.reviewerSlug && blog.reviewerSlug !== blog.authorSlug
      ? getAuthorBySlug(blog.reviewerSlug)
      : undefined;
  const pillar = getPillarBySlug(blog.pillar);
  const canonical = canonicalUrl(`/blog/${blog.slug}`);
  const citation = resolveArticleCitations(blog.studyFinding);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${canonical}#article`,
      headline: blog.title,
      description: blog.seoDescription,
      inLanguage: 'en-US',
      image: resolveArticleSchemaImages(blog.heroImageUrl),
      datePublished: blog.publishedAt,
      dateModified: blog.updatedAt,
      mainEntityOfPage: canonical,
      articleSection: pillar?.name ?? blog.pillar,
      author: author ? buildAuthorNode(author) : { '@type': 'Organization', name: siteConfig.name },
      ...(reviewer ? { reviewedBy: buildAuthorNode(reviewer) } : {}),
      publisher: buildPublisherNode(),
      ...(citation ? { citation } : {}),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: pillar?.name ?? 'Blog', path: `/topics/${blog.pillar}` },
      { name: blog.title, path: `/blog/${blog.slug}` },
    ]),
  ];

  if (blog.faqs.length > 0) {
    graph.push(buildFaqJsonLd(blog.faqs));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildToolJsonLd(tool: InteractiveToolArticle) {
  const author = getAuthorBySlug(tool.authorSlug);
  const reviewer =
    tool.reviewerSlug && tool.reviewerSlug !== tool.authorSlug
      ? getAuthorBySlug(tool.reviewerSlug)
      : undefined;
  const pillar = getPillarBySlug(tool.pillar);
  const canonical = canonicalUrl(`/tools/${tool.slug}`);
  const homeUrl = canonicalUrl('/');
  const citation = resolveArticleCitations(tool.studyFinding);
  const webAppId = `${canonical}#webapp`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebApplication',
      '@id': webAppId,
      name: tool.title,
      url: canonical,
      description: tool.seoDescription,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      inLanguage: 'en-US',
      publisher: { '@id': `${homeUrl}#organization` },
    },
    {
      '@type': 'Article',
      '@id': `${canonical}#article`,
      about: { '@id': webAppId },
      headline: tool.title,
      description: tool.seoDescription,
      inLanguage: 'en-US',
      image: resolveArticleSchemaImages(tool.heroImageUrl),
      datePublished: tool.publishedAt,
      dateModified: tool.updatedAt,
      mainEntityOfPage: canonical,
      articleSection: pillar?.name ?? tool.pillar,
      author: author ? buildAuthorNode(author) : { '@type': 'Organization', name: siteConfig.name },
      ...(reviewer ? { reviewedBy: buildAuthorNode(reviewer) } : {}),
      publisher: buildPublisherNode(),
      ...(citation ? { citation } : {}),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Buyer Tools', path: '/tools' },
      { name: tool.title, path: `/tools/${tool.slug}` },
    ]),
  ];

  if (tool.faqs.length > 0) {
    graph.push(buildFaqJsonLd(tool.faqs));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildAuthorJsonLd(author: AuthorProfile) {
  const homeUrl = canonicalUrl('/');
  const authorUrl = canonicalUrl(`/author/${author.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${authorUrl}#profile`,
    url: authorUrl,
    name: `${author.name} | ${siteConfig.name}`,
    description: author.shortBio,
    inLanguage: 'en-US',
    isPartOf: { '@id': `${homeUrl}#website` },
    mainEntity: buildAuthorNode(author),
    breadcrumb: buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Audit Desks', path: '/about' },
      { name: author.name, path: `/author/${author.slug}` },
    ]),
  };
}
