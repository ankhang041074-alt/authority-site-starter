import {
  blogs,
  comparisons,
  guides,
  reviews,
  siteConfig,
} from '@/data';
import { dispatches, type DispatchIssue } from '@/data/dispatches';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import {
  PARTNER_LEDGER,
  type PartnerLedgerEntry,
} from '@/data/partners.registry';
import { canonicalUrl, socialImageUrl } from '@/data/site.config';
import { resolveShowcasePartnerByUrl } from '@/lib/hero-rotator';
import { formatProductDisplayName } from '@/lib/product-name';
import {
  isVisualGearSkin,
  type BlogArticle,
  type CategorySkin,
  type CompareArticle,
  type GuideArticle,
  type GuideProductItem,
  type ReviewArticle,
} from '@/types/editorial';

export type DistributionCurrency = 'USD' | 'GBP' | 'EUR' | 'CAD' | 'AUD';

export interface PinterestPinItem {
  pinId: string;
  tier: 'guide' | 'review' | 'compare' | 'blog' | 'visual-angle';
  title: string;
  description: string;
  altText: string;
  boardName: string;
  canonicalUrl: string;
  destinationUrl: string;
  localImagePath: string;
  liveImageUrl: string;
  imageWidth: number;
  imageHeight: number;
  verifiedCouponCode?: string;
  verifiedCouponNote: string;
  keywords: string[];
  hashtags: string[];
}

export interface SocialSnippetItem {
  channel: 'x-threads' | 'community-brief';
  headline: string;
  body: string;
  canonicalUrl: string;
  destinationUrl: string;
  note: string;
}

export interface PartnerDistributionPack {
  partnerKey: string;
  brandName: string;
  displayBrandName: string;
  domain: string;
  currency: DistributionCurrency;
  regionGuard: string;
  categorySkin: CategorySkin;
  boardName: string;
  commissionNote: string;
  verifiedCouponCode?: string;
  verifiedCouponNote: string;
  clusterUrls: {
    guides: string[];
    reviews: string[];
    comparisons: string[];
    blogs: string[];
    dispatches: string[];
  };
  pins: PinterestPinItem[];
  socialSnippets: SocialSnippetItem[];
}

export function derivePartnerKey(domain: string): string {
  const bare = domain.replace(/^www\./i, '').toLowerCase();
  return bare.split('.')[0].replace(/[^a-z0-9]/g, '');
}

function truncateClean(text: string, maxLen: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, Math.max(1, maxLen - 1));
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[\s,;:.\-–—·•|]+$/, '').trim()}…`;
}

function detectCurrency(
  entry: PartnerLedgerEntry,
  topProduct?: GuideProductItem,
): { currency: DistributionCurrency; regionGuard: string } {
  const display = topProduct?.priceDisplay ?? '';
  const domain = entry.domain.toLowerCase();
  if (display.includes('£') || domain.endsWith('.co.uk') || domain.endsWith('.uk')) {
    return {
      currency: 'GBP',
      regionGuard:
        'Mainland UK (GB) GBP (£) only — target UK Pinterest boards & audiences; do not promote US or Northern Ireland shipping.',
    };
  }
  if (display.includes('€')) {
    return {
      currency: 'EUR',
      regionGuard: 'EU (EUR €) regional storefront — target matching EU audiences only.',
    };
  }
  if (display.includes('CA$') || domain.endsWith('.ca')) {
    return {
      currency: 'CAD',
      regionGuard: 'Canada (CAD CA$) storefront — target Canadian audiences only.',
    };
  }
  if (display.includes('A$') || domain.endsWith('.com.au') || domain.endsWith('.au')) {
    return {
      currency: 'AUD',
      regionGuard: 'Australia (AUD A$) regional storefront — target Australian audiences only.',
    };
  }
  return {
    currency: 'USD',
    regionGuard: 'US (USD $) primary storefront audience.',
  };
}

function formatShortPrice(
  product: Pick<GuideProductItem, 'price' | 'priceDisplay'>,
  currency: DistributionCurrency,
): string {
  const raw = product.priceDisplay?.trim() ?? '';
  const leading = raw.match(/^(?:CA\$|A\$|[£€$])\s?[\d,]+(?:\.\d{2})?/);
  if (leading) return leading[0].replace(/\s+/g, '');
  const sym =
    currency === 'GBP'
      ? '£'
      : currency === 'EUR'
        ? '€'
        : currency === 'CAD'
          ? 'CA$'
          : currency === 'AUD'
            ? 'A$'
            : '$';
  return `${sym}${product.price.toFixed(2)}`;
}

function buildTextWithGuaranteedUrl(
  lead: string,
  url: string,
  maxTotalLen: number,
): string {
  const cleanUrl = url.trim();
  const maxLead = Math.max(40, maxTotalLen - cleanUrl.length - 1);
  return `${truncateClean(lead, maxLead)} ${cleanUrl}`;
}

function deriveBoardSuggestion(
  _partnerKey: string,
  skin: CategorySkin,
  currency: DistributionCurrency,
): string {
  if (skin === 'outdoor-field') return 'Outdoor & Field Hardware Specifications';
  if (skin === 'smart-home') {
    return currency === 'GBP'
      ? 'UK Smart Home & Interior Upgrades'
      : 'Connected Home & Smart Hardware';
  }
  if (skin === 'auto-tech') return 'Car Tech & Connected Cockpit Gear';
  if (skin === 'hobby-tech') return 'Precision Hobby Tech & Equipment';
  return 'Evidence-Based Wellness & Daily Rituals';
}

function deriveClusterHashtags(
  _partnerKey: string,
  skin: CategorySkin,
  currency: DistributionCurrency,
): { hashtags: string[]; keywords: string[] } {
  if (skin === 'outdoor-field') {
    return {
      hashtags: ['#OutdoorGear', '#PortablePower', '#SpecReview', '#BuyingGuide'],
      keywords: ['outdoor field gear', 'portable equipment', 'spec comparison'],
    };
  }
  if (skin === 'smart-home') {
    return {
      hashtags:
        currency === 'GBP'
          ? ['#UKHomeUpgrade', '#SmartHomeUK', '#InteriorDesignUK', '#SpecReview']
          : ['#SmartHome', '#HomeTech', '#ConnectedHome', '#SpecReview'],
      keywords: ['smart home hardware', 'connected home review', 'buying guide'],
    };
  }
  if (skin === 'auto-tech') {
    return {
      hashtags: ['#CarTech', '#AutoUpgrades', '#SpecReview', '#BuyingGuide'],
      keywords: ['automotive tech', 'head unit compatibility', 'buying guide'],
    };
  }
  return {
    hashtags: ['#EvidenceBased', '#BuyingGuide', '#SpecReview', '#UnitEconomics'],
    keywords: ['product review', 'spec comparison', 'buying guide'],
  };
}

function buildUtmUrl(
  pathname: string,
  source: 'pinterest' | 'x' | 'community',
  partnerKey: string,
): string {
  const base = canonicalUrl(pathname);
  const medium = source === 'community' ? 'referral' : 'organic';
  return `${base}?utm_source=${source}&utm_medium=${medium}&utm_campaign=${partnerKey}`;
}

function resolvePartnerGuides(entry: PartnerLedgerEntry): GuideArticle[] {
  const targetDomain = entry.domain.toLowerCase();
  const primaryGuides: GuideArticle[] = [];

  for (const guide of guides) {
    const topProduct =
      guide.products.find((p) => p.id === guide.editorsPickSpotlight.productId) ??
      guide.products[0];
    const topMatch = topProduct?.ctas.some((cta) => {
      const p = resolveShowcasePartnerByUrl(cta.url);
      return p?.domain.toLowerCase() === targetDomain;
    });
    if (topMatch) {
      primaryGuides.push(guide);
    }
  }
  return primaryGuides;
}

function extractVerifiedCoupon(
  entry: PartnerLedgerEntry,
  primaryGuide: GuideArticle,
  matchingDispatches: DispatchIssue[],
): { code?: string; note: string } {
  const verifiedProducts = primaryGuide.products.filter(
    (p) => p.couponVerified === true && Boolean(p.couponCode),
  );
  const topWithCoupon = verifiedProducts[0];
  if (topWithCoupon?.couponCode) {
    const cleanNote =
      topWithCoupon.couponNote?.trim() ||
      entry.liveDealTarget?.readerCouponLabel?.trim() ||
      matchingDispatches.find((d) => d.couponCode === topWithCoupon.couponCode)?.couponNote?.trim() ||
      `Verified reader code ${topWithCoupon.couponCode} (cart-tested before publication).`;
    return { code: topWithCoupon.couponCode, note: cleanNote };
  }
  return {
    code: undefined,
    note: 'None (no verified reader promo code active — do not invent or scrape coupon codes).',
  };
}

function pickUniqueImage(
  candidates: Array<string | undefined>,
  usedImages: Set<string>,
  fallback: string,
): string {
  for (const raw of candidates) {
    if (!raw || !raw.endsWith('.webp')) continue;
    if (!usedImages.has(raw)) {
      usedImages.add(raw);
      return raw;
    }
  }
  const firstValid = candidates.find((c) => Boolean(c && c.endsWith('.webp')));
  return firstValid ?? fallback;
}

function toPinImageMeta(imageUrl: string): {
  localImagePath: string;
  liveImageUrl: string;
  imageWidth: number;
  imageHeight: number;
} {
  const normalized = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  const dims = IMAGE_DIMENSIONS[normalized] ?? { width: 1200, height: 1200 };
  return {
    localImagePath: `public${normalized}`,
    liveImageUrl: socialImageUrl(normalized),
    imageWidth: dims.width,
    imageHeight: dims.height,
  };
}

function deriveCouponShortNote(
  entry: PartnerLedgerEntry,
  coupon: { code?: string; note: string },
): string | undefined {
  if (!coupon.code) return undefined;
  if (entry.liveDealTarget?.readerCouponLabel) {
    const label = entry.liveDealTarget.readerCouponLabel.trim().replace(/\.$/, '');
    return `${label}.`;
  }
  const pctMatch = coupon.note.match(/(\d+(?:\.\d+)?%)/);
  const autoApplied = /auto-?appl/i.test(coupon.note);
  if (pctMatch) {
    return autoApplied
      ? `Code ${coupon.code} (auto-applied ${pctMatch[1]} off).`
      : `Code ${coupon.code} (${pctMatch[1]} off).`;
  }
  return `Verified reader code: ${coupon.code}.`;
}

function escapeRegExp(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPinDescription(parts: {
  lead: string;
  couponCode?: string;
  couponShortNote?: string;
  regionShortNote?: string;
  hashtags: string[];
}): string {
  const hashTail = parts.hashtags.slice(0, 4).join(' ');
  const leadAlreadyHasCoupon = Boolean(
    parts.couponCode &&
      new RegExp(`\\b${escapeRegExp(parts.couponCode)}\\b`, 'i').test(parts.lead),
  );
  const suffixParts: string[] = [];
  if (parts.couponCode && !leadAlreadyHasCoupon) {
    suffixParts.push(
      parts.couponShortNote || `Verified reader code: ${parts.couponCode}.`,
    );
  }
  if (parts.regionShortNote) {
    suffixParts.push(parts.regionShortNote);
  }
  const suffix = [...suffixParts, hashTail].filter(Boolean).join(' ');
  const maxLeadLen = Math.max(120, 495 - suffix.length - 1);
  const cleanLead = truncateClean(parts.lead, maxLeadLen);
  return truncateClean(`${cleanLead} ${suffix}`, 500);
}

export function buildPartnerDistributionPack(
  partnerIdentifier: string,
): PartnerDistributionPack | null {
  const needle = partnerIdentifier.trim().toLowerCase().replace(/^www\./, '');
  const entry = Object.values(PARTNER_LEDGER).find(
    (item) =>
      item.domain.toLowerCase() === needle ||
      derivePartnerKey(item.domain) === needle ||
      item.brandName.toLowerCase() === needle ||
      (item.heroTabLabel?.toLowerCase() === needle),
  );
  if (!entry || !entry.active) return null;

  const partnerGuides = resolvePartnerGuides(entry);
  if (partnerGuides.length === 0) return null;

  const primaryGuide = partnerGuides[0];
  const topProduct =
    primaryGuide.products.find(
      (p) => p.id === primaryGuide.editorsPickSpotlight.productId,
    ) ?? primaryGuide.products[0];

  const partnerKey = derivePartnerKey(entry.domain);
  const displayBrandName = (
    entry.brandName === 'BODEGA Cooler' ? 'Bodega Cooler' : entry.brandName
  ).trim();
  const { currency, regionGuard } = detectCurrency(entry, topProduct);
  const skin: CategorySkin =
    primaryGuide.categorySkin ??
    (primaryGuide.vertical === 'gear' ? 'hobby-tech' : 'wellness');
  const boardName = deriveBoardSuggestion(partnerKey, skin, currency);
  const { hashtags, keywords } = deriveClusterHashtags(partnerKey, skin, currency);

  const guideSlugs = new Set<string>();
  const reviewSlugs = new Set<string>();
  const compareSlugs = new Set<string>();
  const blogSlugs = new Set<string>();
  const guidePaths = new Set<string>();

  for (const g of partnerGuides) {
    guideSlugs.add(g.slug);
    guidePaths.add(`/guides/${g.slug}`);
    for (const rSlug of g.clusterLinks.reviewSlugs ?? []) reviewSlugs.add(rSlug);
    compareSlugs.add(g.clusterLinks.compareSlug);
    for (const cSlug of g.clusterLinks.extraCompareSlugs ?? []) compareSlugs.add(cSlug);
    blogSlugs.add(g.clusterLinks.blogSlug);
    for (const bSlug of g.clusterLinks.extraBlogSlugs ?? []) blogSlugs.add(bSlug);
  }
  for (const slug of entry.liveDealTarget?.slugs ?? []) {
    if (guides.some((g) => g.slug === slug)) {
      guideSlugs.add(slug);
      guidePaths.add(`/guides/${slug}`);
    } else if (comparisons.some((c) => c.slug === slug)) {
      compareSlugs.add(slug);
    } else if (reviews.some((r) => r.slug === slug)) {
      reviewSlugs.add(slug);
    } else if (blogs.some((b) => b.slug === slug)) {
      blogSlugs.add(slug);
    }
  }

  const allClusterGuides: GuideArticle[] = guides.filter((g) =>
    guideSlugs.has(g.slug),
  );
  const clusterReviews: ReviewArticle[] = reviews.filter((r) =>
    reviewSlugs.has(r.slug),
  );
  const clusterCompares: CompareArticle[] = comparisons.filter((c) =>
    compareSlugs.has(c.slug),
  );
  const clusterBlogs: BlogArticle[] = blogs.filter((b) => blogSlugs.has(b.slug));
  const clusterDispatches: DispatchIssue[] = dispatches.filter((d) =>
    guidePaths.has(d.guidePath),
  );

  const isHardwareCluster = isVisualGearSkin(skin);
  const coupon = extractVerifiedCoupon(entry, primaryGuide, clusterDispatches);
  const couponShortNote = deriveCouponShortNote(entry, coupon);
  const regionShortNote =
    currency === 'GBP'
      ? 'Mainland UK (GBP) delivery only.'
      : currency === 'EUR'
        ? 'EU (EUR) regional storefront.'
        : currency === 'CAD'
          ? 'Canada (CAD) regional storefront.'
          : currency === 'AUD'
            ? 'Australia (AUD) regional storefront.'
            : undefined;
  const blogRegionNote =
    currency === 'GBP'
      ? 'UK (GBP) regional guide.'
      : currency === 'EUR'
        ? 'EU (EUR) regional guide.'
        : currency === 'CAD'
          ? 'Canada (CAD) regional guide.'
          : currency === 'AUD'
            ? 'Australia (AUD) regional guide.'
            : undefined;

  const fallbackImg =
    primaryGuide.heroImageUrl ??
    topProduct?.imageUrl ??
    '/og-editorial.png';
  const usedImages = new Set<string>();
  const pins: PinterestPinItem[] = [];

  // Pin 1: Tier 1/2 Primary Guide Hub
  const guideImg = pickUniqueImage(
    [primaryGuide.heroImageUrl, topProduct?.imageUrl],
    usedImages,
    fallbackImg,
  );
  const topDisplayName = topProduct
    ? formatProductDisplayName(topProduct.brand, topProduct.name)
    : displayBrandName;
  const topPrice = topProduct ? formatShortPrice(topProduct, currency) : '';
  const guideLead =
    primaryGuide.sapo.length > 260
      ? primaryGuide.sapo
      : `${primaryGuide.sapo} Top #1 pick: ${topDisplayName}${topPrice ? ` (${topPrice})` : ''}.`;
  pins.push({
    pinId: `${partnerKey}-pin-01-guide`,
    tier: 'guide',
    title: truncateClean(primaryGuide.seoTitle || primaryGuide.title, 100),
    description: buildPinDescription({
      lead: guideLead,
      couponCode: coupon.code,
      couponShortNote,
      regionShortNote,
      hashtags,
    }),
    altText: truncateClean(
      `${displayBrandName} lineup comparison: ${topDisplayName} and audited sibling ${isHardwareCluster ? 'models' : 'formulas'}`,
      500,
    ),
    boardName,
    canonicalUrl: canonicalUrl(`/guides/${primaryGuide.slug}`),
    destinationUrl: buildUtmUrl(
      `/guides/${primaryGuide.slug}`,
      'pinterest',
      partnerKey,
    ),
    ...toPinImageMeta(guideImg),
    verifiedCouponCode: coupon.code,
    verifiedCouponNote: coupon.note,
    keywords,
    hashtags,
  });

  // Pin 2: Tier 5 Standalone Single-SKU Review
  const primaryReview = clusterReviews[0];
  if (primaryReview) {
    const revImg = pickUniqueImage(
      [
        primaryReview.product.imageUrl,
        ...(primaryReview.product.galleryImages?.map((g) => g.url) ?? []),
      ],
      usedImages,
      fallbackImg,
    );
    const revPrice = formatShortPrice(primaryReview.product, currency);
    const scoreText =
      typeof primaryReview.product.overallScore === 'number'
        ? `Rated ${primaryReview.product.overallScore.toFixed(1)}/10 (${revPrice}).`
        : `Verified price: ${revPrice}.`;
    pins.push({
      pinId: `${partnerKey}-pin-02-review`,
      tier: 'review',
      title: truncateClean(primaryReview.seoTitle || primaryReview.title, 100),
      description: buildPinDescription({
        lead: `${scoreText} ${primaryReview.sapo}`,
        couponCode: coupon.code,
        couponShortNote,
        regionShortNote,
        hashtags,
      }),
      altText: truncateClean(
        `${formatProductDisplayName(primaryReview.product.brand, primaryReview.product.name)} studio product image`,
        500,
      ),
      boardName,
      canonicalUrl: canonicalUrl(`/reviews/${primaryReview.slug}`),
      destinationUrl: buildUtmUrl(
        `/reviews/${primaryReview.slug}`,
        'pinterest',
        partnerKey,
      ),
      ...toPinImageMeta(revImg),
      verifiedCouponCode: coupon.code,
      verifiedCouponNote: coupon.note,
      keywords,
      hashtags,
    });
  }

  // Pin 3: Tier 3 1v1 Head-to-Head Comparison
  const primaryCompare = clusterCompares[0];
  if (primaryCompare) {
    const cmpImg = pickUniqueImage(
      [primaryCompare.contenderB.imageUrl, primaryCompare.contenderA.imageUrl],
      usedImages,
      fallbackImg,
    );
    pins.push({
      pinId: `${partnerKey}-pin-03-compare`,
      tier: 'compare',
      title: truncateClean(primaryCompare.seoTitle || primaryCompare.title, 100),
      description: buildPinDescription({
        lead: `${primaryCompare.sapo} ${
          isHardwareCluster
            ? 'Compare exact dimensions, power/materials, and net value head-to-head.'
            : 'Compare exact servings, lab COAs, and cost per dose head-to-head.'
        }`,
        couponCode: coupon.code,
        couponShortNote,
        regionShortNote,
        hashtags,
      }),
      altText: truncateClean(
        `Head-to-head comparison: ${primaryCompare.title}`,
        500,
      ),
      boardName,
      canonicalUrl: canonicalUrl(`/compare/${primaryCompare.slug}`),
      destinationUrl: buildUtmUrl(
        `/compare/${primaryCompare.slug}`,
        'pinterest',
        partnerKey,
      ),
      ...toPinImageMeta(cmpImg),
      verifiedCouponCode: coupon.code,
      verifiedCouponNote: coupon.note,
      keywords,
      hashtags,
    });
  }

  // Pin 4: Tier 4 Buyer-Question / Technical Explainer Blog (zero-affiliate educational entry)
  const primaryBlog = clusterBlogs[0];
  if (primaryBlog) {
    const galleryPool = primaryGuide.products.flatMap(
      (p) => p.galleryImages?.map((g) => g.url) ?? [],
    );
    const siblingProductImgs = primaryGuide.products
      .slice(1)
      .map((p) => p.imageUrl);
    const blogImg = pickUniqueImage(
      [primaryBlog.heroImageUrl, ...galleryPool, ...siblingProductImgs],
      usedImages,
      fallbackImg,
    );
    pins.push({
      pinId: `${partnerKey}-pin-04-blog`,
      tier: 'blog',
      title: truncateClean(primaryBlog.seoTitle || primaryBlog.title, 100),
      description: buildPinDescription({
        lead: `${primaryBlog.sapo} Free technical buying explainer (no fluff) from ${siteConfig.name}.`,
        regionShortNote: blogRegionNote,
        hashtags,
      }),
      altText: truncateClean(`${primaryBlog.title} technical reference visual`, 500),
      boardName,
      canonicalUrl: canonicalUrl(`/blog/${primaryBlog.slug}`),
      destinationUrl: buildUtmUrl(
        `/blog/${primaryBlog.slug}`,
        'pinterest',
        partnerKey,
      ),
      ...toPinImageMeta(blogImg),
      verifiedCouponNote:
        'Educational Tier 4 guide (zero affiliate links on page; links onward to buying guide).',
      keywords,
      hashtags,
    });
  }

  // Pin 5: Extra unique visual-angle Pin (detail gallery angle or runner-up SKU) for staggered multi-day pinning
  const bonusCandidates: Array<{
    url: string;
    label: string;
    product: GuideProductItem;
  }> = [];
  for (const product of primaryGuide.products) {
    for (const slide of product.galleryImages ?? []) {
      if (slide.url.endsWith('.webp') && !usedImages.has(slide.url)) {
        bonusCandidates.push({
          url: slide.url,
          label: slide.label,
          product,
        });
      }
    }
    if (product.imageUrl?.endsWith('.webp') && !usedImages.has(product.imageUrl)) {
      bonusCandidates.push({
        url: product.imageUrl,
        label: product.bestForBadge,
        product,
      });
    }
  }

  const bonusSlide = bonusCandidates[0];
  if (bonusSlide) {
    usedImages.add(bonusSlide.url);
    const bonusName = formatProductDisplayName(
      bonusSlide.product.brand,
      bonusSlide.product.name,
    );
    const bonusPrice = formatShortPrice(bonusSlide.product, currency);
    const anchorPath = `/guides/${primaryGuide.slug}#product-${bonusSlide.product.id}`;
    pins.push({
      pinId: `${partnerKey}-pin-05-detail`,
      tier: 'visual-angle',
      title: truncateClean(
        `${bonusName} (${bonusPrice}) — ${bonusSlide.label}`,
        100,
      ),
      description: buildPinDescription({
        lead: `${bonusSlide.product.oneLineVerdict || bonusSlide.product.subtitle} Ranked #${bonusSlide.product.rank} (${bonusPrice}) in our ${displayBrandName} ${isHardwareCluster ? 'spec' : 'buying'} guide.`,
        couponCode: coupon.code,
        couponShortNote,
        regionShortNote,
        hashtags,
      }),
      altText: truncateClean(`${bonusName}: ${bonusSlide.label}`, 500),
      boardName,
      canonicalUrl: canonicalUrl(anchorPath),
      destinationUrl: `${buildUtmUrl(`/guides/${primaryGuide.slug}`, 'pinterest', partnerKey)}#product-${bonusSlide.product.id}`,
      ...toPinImageMeta(bonusSlide.url),
      verifiedCouponCode: coupon.code,
      verifiedCouponNote: coupon.note,
      keywords,
      hashtags,
    });
  }

  // Off-Page Social Snippets (X/Threads + Non-Spam Community/Reddit Technical Summary)
  const guideCanonical = canonicalUrl(`/guides/${primaryGuide.slug}`);
  const xCouponBit = coupon.code ? ` Code: ${coupon.code}.` : '';
  const xBody = buildTextWithGuaranteedUrl(
    `${displayBrandName}: ${primaryGuide.products.length} in-stock ${isHardwareCluster ? 'models' : 'products'} audited. #1 pick: ${topDisplayName} (${topPrice}).${xCouponBit}`,
    guideCanonical,
    280,
  );

  const socialSnippets: SocialSnippetItem[] = [
    {
      channel: 'x-threads',
      headline: `${displayBrandName} Spec Summary (X / Threads)`,
      body: xBody,
      canonicalUrl: guideCanonical,
      destinationUrl: buildUtmUrl(`/guides/${primaryGuide.slug}`, 'x', partnerKey),
      note: 'Post with the Guide hero .webp image attached; keep affiliate disclosure on the landing page.',
    },
  ];

  if (primaryBlog) {
    const blogCanonical = canonicalUrl(`/blog/${primaryBlog.slug}`);
    socialSnippets.push({
      channel: 'community-brief',
      headline: `${displayBrandName} Non-Promotional Technical Brief (Reddit / Forums / FB Groups)`,
      body: buildTextWithGuaranteedUrl(
        `${primaryBlog.title} — ${primaryBlog.sapo} Zero affiliate links:`,
        blogCanonical,
        420,
      ),
      canonicalUrl: blogCanonical,
      destinationUrl: buildUtmUrl(
        `/blog/${primaryBlog.slug}`,
        'community',
        partnerKey,
      ),
      note: 'Always share the zero-affiliate Tier 4 /blog/ technical explainer in strict communities; never drop raw ?ref= links.',
    });
  }

  return {
    partnerKey,
    brandName: entry.brandName,
    displayBrandName,
    domain: entry.domain,
    currency,
    regionGuard,
    categorySkin: skin,
    boardName,
    commissionNote: entry.commissionNote ?? 'GoAffPro Direct Partner',
    verifiedCouponCode: coupon.code,
    verifiedCouponNote: coupon.note,
    clusterUrls: {
      guides: allClusterGuides.map((g) => canonicalUrl(`/guides/${g.slug}`)),
      reviews: clusterReviews.map((r) => canonicalUrl(`/reviews/${r.slug}`)),
      comparisons: clusterCompares.map((c) => canonicalUrl(`/compare/${c.slug}`)),
      blogs: clusterBlogs.map((b) => canonicalUrl(`/blog/${b.slug}`)),
      dispatches: clusterDispatches.map((d) => canonicalUrl(`/dispatch/${d.slug}`)),
    },
    pins,
    socialSnippets,
  };
}

export function buildAllActiveDistributionPacks(): PartnerDistributionPack[] {
  const packs: PartnerDistributionPack[] = [];
  for (const entry of Object.values(PARTNER_LEDGER)) {
    if (!entry.active) continue;
    const pack = buildPartnerDistributionPack(entry.domain);
    if (pack) packs.push(pack);
  }
  return packs;
}

function escapeCsvCell(raw: string): string {
  const cleaned = raw.replace(/\r?\n/g, ' ').trim();
  const safe = /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Generates a Pinterest Business Bulk Create Pins CSV (`<= 200` rows per upload).
 * Exact column order expected by Pinterest Ads/Business Bulk Pin Uploader.
 */
export function renderPinterestBulkCsv(
  packs: PartnerDistributionPack[],
): string {
  const header = [
    'Title',
    'Media URL',
    'Pinterest board',
    'Thumbnail',
    'Description',
    'Link',
    'Publish date',
    'Keywords',
  ].join(',');

  const rows: string[] = [header];
  for (const pack of packs) {
    for (const pin of pack.pins) {
      rows.push(
        [
          escapeCsvCell(pin.title),
          escapeCsvCell(pin.liveImageUrl),
          escapeCsvCell(pin.boardName),
          '',
          escapeCsvCell(pin.description),
          escapeCsvCell(pin.destinationUrl),
          '',
          escapeCsvCell(pin.keywords.join(', ')),
        ].join(','),
      );
    }
  }
  return `${rows.join('\n')}\n`;
}

export function renderDistributionPackMarkdown(
  pack: PartnerDistributionPack,
): string {
  const lines: string[] = [
    `# ${pack.displayBrandName} — Off-Page Pinterest & Social Distribution Pack`,
    '',
    `> Generated directly from ${siteConfig.name}'s validated data layer (\`src/data/\` + \`PARTNER_LEDGER\`). Zero fabricated specs, prices, or coupons.`,
    '',
    '## Cluster Summary & Guardrails',
    '',
    `- **Partner Domain**: \`${pack.domain}\` (\`${pack.commissionNote}\`)`,
    `- **Currency & Region Guard**: \`${pack.currency}\` — ${pack.regionGuard}`,
    `- **Recommended Pinterest Board**: \`${pack.boardName}\``,
    `- **Verified Reader Coupon**: ${pack.verifiedCouponCode ? `\`${pack.verifiedCouponCode}\` — ${pack.verifiedCouponNote}` : pack.verifiedCouponNote}`,
    `- **Staggered Cadence**: Publish 1 Pin per day (${pack.pins.length} unique \`.webp\` visuals ready; never post duplicate images back-to-back).`,
    '',
    '### Canonical Cluster URLs',
    ...pack.clusterUrls.guides.map((u) => `- **Guide**: ${u}`),
    ...pack.clusterUrls.reviews.map((u) => `- **Single-SKU Review**: ${u}`),
    ...pack.clusterUrls.comparisons.map((u) => `- **1v1 Compare**: ${u}`),
    ...pack.clusterUrls.blogs.map((u) => `- **Technical Blog**: ${u}`),
    ...pack.clusterUrls.dispatches.map((u) => `- **Dispatch**: ${u}`),
    '',
    '---',
    '',
    `## Ready-to-Post Pinterest Pins (${pack.pins.length} Unique Visuals)`,
    '',
  ];

  for (const [idx, pin] of pack.pins.entries()) {
    lines.push(
      `### Pin ${idx + 1} (${pin.tier.toUpperCase()}) — \`${pin.pinId}\``,
      '',
      `- **Board**: ${pin.boardName}`,
      `- **Pin Title** (${pin.title.length}/100 chars): ${pin.title}`,
      `- **Pin Description** (${pin.description.length}/500 chars): ${pin.description}`,
      `- **Alt Text**: ${pin.altText}`,
      `- **Destination URL (UTM)**: ${pin.destinationUrl}`,
      `- **Canonical URL**: ${pin.canonicalUrl}`,
      `- **Local \`.webp\` Asset**: \`${pin.localImagePath}\` (${pin.imageWidth}×${pin.imageHeight})`,
      `- **Live Image URL**: ${pin.liveImageUrl}`,
      `- **Verified Coupon Note**: ${pin.verifiedCouponNote}`,
      `- **Keywords**: ${pin.keywords.join(', ')}`,
      '',
    );
  }

  lines.push('---', '', '## Off-Page Social Snippets (X / Threads / Communities)', '');
  for (const snippet of pack.socialSnippets) {
    lines.push(
      `### ${snippet.headline}`,
      '',
      '```text',
      snippet.body,
      '```',
      '',
      `- **Tracked URL**: ${snippet.destinationUrl}`,
      `- **Posting Note**: ${snippet.note}`,
      '',
    );
  }

  return `${lines.join('\n')}\n`;
}
