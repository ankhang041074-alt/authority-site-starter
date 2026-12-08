import { siteConfig } from './site.config';
import { authors } from './authors';
import { guides } from './guides';
import { reviews } from './reviews';
import { comparisons } from './comparisons';
import { blogs } from './blogs';
import { tools } from './tools';
import { dispatches } from './dispatches';
import { IMAGE_DIMENSIONS } from './image-dimensions';
import { calculateProductUnitCost } from './affiliate-links.helper';
import {
  cleanBrandName,
  formatProductDisplayName,
  nameContainsBrand,
  stripLeadingBrand,
} from '@/lib/product-name';
import type {
  AuthorProfile,
  BlogArticle,
  CompareArticle,
  EditorialVertical,
  GuideArticle,
  InteractiveToolArticle,
  PillarDefinition,
  PillarSlug,
  ReviewArticle,
  UnifiedEditorialCard,
} from '@/types/editorial';

export { siteConfig, authors, guides, reviews, comparisons, blogs, tools };

export const CALIBRATED_SCORE_MIN = 5.0;
export const CALIBRATED_SCORE_MAX = 9.5;

export function isValidCalibratedScore(score: unknown): score is number {
  return (
    typeof score === 'number' &&
    Number.isFinite(score) &&
    score >= CALIBRATED_SCORE_MIN &&
    score <= CALIBRATED_SCORE_MAX
  );
}

export function getPillarBySlug(slug: string): PillarDefinition | undefined {
  return siteConfig.pillars.find((p) => p.slug === slug);
}

export function getAuthorBySlug(slug: string): AuthorProfile | undefined {
  return authors.find((a) => a.slug === slug);
}

export function getAllGuides(pillar?: PillarSlug): GuideArticle[] {
  const list = [...guides].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return pillar ? list.filter((g) => g.pillar === pillar) : list;
}

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return guides.find((g) => g.slug === slug);
}

export function getAllReviews(pillar?: PillarSlug): ReviewArticle[] {
  const list = [...reviews].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return pillar ? list.filter((r) => r.pillar === pillar) : list;
}

export function getReviewBySlug(slug: string): ReviewArticle | undefined {
  return reviews.find((r) => r.slug === slug);
}

export function getReviewByProductId(productId: string): ReviewArticle | undefined {
  return reviews.find((r) => r.productId === productId);
}

export function getAllComparisons(pillar?: PillarSlug): CompareArticle[] {
  const list = [...comparisons].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return pillar ? list.filter((c) => c.pillar === pillar) : list;
}

export function getComparisonBySlug(slug: string): CompareArticle | undefined {
  return comparisons.find((c) => c.slug === slug);
}

export function getAllBlogs(pillar?: PillarSlug): BlogArticle[] {
  const list = [...blogs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return pillar ? list.filter((b) => b.pillar === pillar) : list;
}

export function getBlogBySlug(slug: string): BlogArticle | undefined {
  return blogs.find((b) => b.slug === slug);
}

export function getAllTools(pillar?: PillarSlug): InteractiveToolArticle[] {
  const list = [...tools].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return pillar ? list.filter((t) => t.pillar === pillar) : list;
}

export function getToolBySlug(slug: string): InteractiveToolArticle | undefined {
  return tools.find((t) => t.slug === slug);
}

export function toUnifiedCardFromTool(t: InteractiveToolArticle): UnifiedEditorialCard {
  const author = getAuthorBySlug(t.authorSlug);
  const pillar = getPillarBySlug(t.pillar);
  return {
    kind: 'tool',
    slug: t.slug,
    href: `/tools/${t.slug}`,
    pillar: t.pillar,
    vertical: t.vertical,
    pillarName: pillar?.name ?? t.pillar,
    eyebrow: `${pillar?.name.toUpperCase() ?? t.pillar.toUpperCase()} · INTERACTIVE CALCULATOR`,
    title: t.title,
    sapo: t.sapo,
    authorName: author?.name ?? 'Editorial Audit Desk',
    authorCredentials: author?.credentials ?? '',
    updatedAt: t.updatedAt,
    readTimeMinutes: t.readTimeMinutes,
    artworkPreset: t.heroArtworkPreset,
    imageUrl: t.heroImageUrl,
    imageFit: t.heroImageFit ?? 'contain',
    imagePosition: t.heroImagePosition,
    photoCredit: t.heroPhotoCredit,
  };
}

export function toUnifiedCardFromGuide(g: GuideArticle): UnifiedEditorialCard {
  const author = getAuthorBySlug(g.authorSlug);
  const pillar = getPillarBySlug(g.pillar);
  const topProduct =
    g.products.find((p) => p.id === g.editorsPickSpotlight.productId) ??
    g.products[0];
  const resolvedImageUrl = g.heroImageUrl ?? topProduct?.imageUrl;
  const resolvedImageFit = g.heroImageUrl
    ? (g.heroImageFit ?? 'contain')
    : (topProduct?.imageFit ?? 'contain');
  return {
    kind: 'guide',
    slug: g.slug,
    href: `/guides/${g.slug}`,
    pillar: g.pillar,
    vertical: g.vertical,
    pillarName: pillar?.name ?? g.pillar,
    eyebrow: `${pillar?.name.toUpperCase() ?? g.pillar.toUpperCase()} · BUYING GUIDE`,
    title: g.title,
    sapo: g.sapo,
    authorName: author?.name ?? 'Editorial Audit Desk',
    authorCredentials: author?.credentials ?? '',
    updatedAt: g.updatedAt,
    readTimeMinutes: g.readTimeMinutes,
    artworkPreset: g.heroArtworkPreset,
    imageUrl: resolvedImageUrl,
    imageFit: resolvedImageFit,
    imagePosition: g.heroImagePosition,
    photoCredit: resolvedImageUrl
      ? (g.heroPhotoCredit ?? topProduct?.photoCredit ?? topProduct?.brand)
      : undefined,
  };
}

export function toUnifiedCardFromReview(r: ReviewArticle): UnifiedEditorialCard {
  const author = getAuthorBySlug(r.authorSlug);
  const pillar = getPillarBySlug(r.pillar);
  const scoreBadge =
    typeof r.product.overallScore === 'number'
      ? ` · ${r.product.overallScore.toFixed(1)}/10`
      : '';
  return {
    kind: 'review',
    slug: r.slug,
    href: `/reviews/${r.slug}`,
    pillar: r.pillar,
    vertical: r.vertical,
    pillarName: pillar?.name ?? r.pillar,
    eyebrow: `${pillar?.name.toUpperCase() ?? r.pillar.toUpperCase()} · SKU REVIEW${scoreBadge}`,
    title: r.title,
    sapo: r.sapo,
    authorName: author?.name ?? 'Editorial Audit Desk',
    authorCredentials: author?.credentials ?? '',
    updatedAt: r.updatedAt,
    readTimeMinutes: r.readTimeMinutes,
    artworkPreset: r.product.artworkPreset ?? 'botanical-jar',
    imageUrl: r.product.imageUrl,
    imageFit: r.product.imageFit ?? 'contain',
    photoCredit: r.product.imageUrl
      ? (r.product.photoCredit ?? r.product.brand)
      : undefined,
  };
}

export function toUnifiedCardFromCompare(c: CompareArticle): UnifiedEditorialCard {
  const author = getAuthorBySlug(c.authorSlug);
  const pillar = getPillarBySlug(c.pillar);
  return {
    kind: 'compare',
    slug: c.slug,
    href: `/compare/${c.slug}`,
    pillar: c.pillar,
    vertical: c.vertical,
    pillarName: pillar?.name ?? c.pillar,
    eyebrow: `${pillar?.name.toUpperCase() ?? c.pillar.toUpperCase()} · COMPARE`,
    title: c.title,
    sapo: c.sapo,
    authorName: author?.name ?? 'Editorial Audit Desk',
    authorCredentials: author?.credentials ?? '',
    updatedAt: c.updatedAt,
    readTimeMinutes: c.readTimeMinutes,
    artworkPreset: c.contenderA.artworkPreset,
    imageUrl: c.contenderA.imageUrl,
    imageFit: c.contenderA.imageFit,
    photoCredit: c.contenderA.imageUrl
      ? (c.contenderA.photoCredit ?? c.contenderA.brand)
      : undefined,
  };
}

export function toUnifiedCardFromBlog(b: BlogArticle): UnifiedEditorialCard {
  const author = getAuthorBySlug(b.authorSlug);
  const pillar = getPillarBySlug(b.pillar);
  const parentGuide = getGuideBySlug(b.clusterLinks.guideSlug);
  const parentTop =
    parentGuide?.products.find(
      (p) => p.id === parentGuide.editorsPickSpotlight.productId,
    ) ?? parentGuide?.products[0];
  const resolvedImageUrl =
    b.heroImageUrl ?? parentGuide?.heroImageUrl ?? parentTop?.imageUrl;
  const resolvedImageFit = b.heroImageUrl
    ? (b.heroImageFit ?? 'contain')
    : parentGuide?.heroImageUrl
      ? (parentGuide.heroImageFit ?? 'contain')
      : (parentTop?.imageFit ?? 'contain');
  return {
    kind: 'blog',
    slug: b.slug,
    href: `/blog/${b.slug}`,
    pillar: b.pillar,
    vertical: b.vertical,
    pillarName: pillar?.name ?? b.pillar,
    eyebrow: `${pillar?.name.toUpperCase() ?? b.pillar.toUpperCase()} · EVIDENCE`,
    title: b.title,
    sapo: b.sapo,
    authorName: author?.name ?? 'Editorial Audit Desk',
    authorCredentials: author?.credentials ?? '',
    updatedAt: b.updatedAt,
    readTimeMinutes: b.readTimeMinutes,
    artworkPreset: b.heroArtworkPreset,
    imageUrl: resolvedImageUrl,
    imageFit: resolvedImageFit,
    imagePosition: b.heroImagePosition,
    photoCredit: resolvedImageUrl
      ? (b.heroPhotoCredit ?? parentGuide?.heroPhotoCredit ?? parentTop?.brand)
      : undefined,
  };
}

export function getAllUnifiedCards(pillar?: PillarSlug): UnifiedEditorialCard[] {
  const combined: UnifiedEditorialCard[] = [
    ...guides.map(toUnifiedCardFromGuide),
    ...reviews.map(toUnifiedCardFromReview),
    ...comparisons.map(toUnifiedCardFromCompare),
    ...blogs.map(toUnifiedCardFromBlog),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return pillar ? combined.filter((item) => item.pillar === pillar) : combined;
}

function isDurableHardwareCard(card: UnifiedEditorialCard): boolean {
  if (card.vertical === 'gear') return true;
  if (card.kind === 'guide') {
    const g = getGuideBySlug(card.slug);
    return g?.guideType === 'durable';
  }
  if (card.kind === 'review') {
    const r = getReviewBySlug(card.slug);
    return r?.guideType === 'durable';
  }
  if (card.kind === 'compare') {
    const c = getComparisonBySlug(card.slug);
    const parent = c ? getGuideBySlug(c.clusterLinks.guideSlug) : undefined;
    return parent?.guideType === 'durable';
  }
  if (card.kind === 'blog') {
    const b = getBlogBySlug(card.slug);
    const parent = b ? getGuideBySlug(b.clusterLinks.guideSlug) : undefined;
    return parent?.guideType === 'durable';
  }
  return false;
}

function isPetNutritionSlug(slug: string): boolean {
  return /(wysong|epigen|uretic|archetype|feline-canine|cat-food|dog-food|pet-nutrition|pet-food|kibble|orijen|ziwi|feline|canine)/i.test(
    slug,
  );
}

function getCardCategorySkin(card: UnifiedEditorialCard): string | undefined {
  if (card.kind === 'guide') return getGuideBySlug(card.slug)?.categorySkin;
  if (card.kind === 'review') return getReviewBySlug(card.slug)?.categorySkin;
  if (card.kind === 'compare') return getComparisonBySlug(card.slug)?.categorySkin;
  if (card.kind === 'blog') return getBlogBySlug(card.slug)?.categorySkin;
  return undefined;
}

/**
 * STRICT VERTICAL-ISOLATED KEEP READING RECOMMENDATIONS:
 * - Wellness articles ('wellness') NEVER suggest Gear ('gear') articles.
 * - Within Wellness, Pet-Nutrition articles prioritize sibling pet-nutrition cards first,
 *   while human supplement/skincare articles keep human wellness cards ahead of pet diets.
 * - Gear articles ('gear') prioritize sibling 'gear' articles matching the same CategorySkin first,
 *   then other 'gear' articles, then durable hardware articles (never consumables).
 */
export function getKeepReadingCards(
  excludeHref: string,
  preferredPillar?: PillarSlug,
  count = 3,
  preferredVertical?: EditorialVertical,
  excludeHrefs?: Iterable<string>,
): UnifiedEditorialCard[] {
  const fullFeed = getAllUnifiedCards();
  const currentCard = fullFeed.find((c) => c.href === excludeHref);
  const all = fullFeed.filter((c) => c.href !== excludeHref);
  const excludedSet = new Set<string>([excludeHref]);
  if (excludeHrefs) {
    for (const href of excludeHrefs) {
      if (href) excludedSet.add(href);
    }
  }
  const targetVertical: EditorialVertical =
    preferredVertical ?? currentCard?.vertical ?? 'wellness';

  const selectVerticalCandidates = (pool: UnifiedEditorialCard[]): UnifiedEditorialCard[] => {
    if (targetVertical === 'gear') {
      const currentSkin = currentCard ? getCardCategorySkin(currentCard) : undefined;
      const sameSkinGear = currentSkin
        ? pool.filter((c) => c.vertical === 'gear' && getCardCategorySkin(c) === currentSkin)
        : [];
      const otherGear = pool.filter(
        (c) => c.vertical === 'gear' && (!currentSkin || getCardCategorySkin(c) !== currentSkin),
      );
      const durableFallback = pool.filter(
        (c) => c.vertical !== 'gear' && isDurableHardwareCard(c),
      );
      return [...sameSkinGear, ...otherGear, ...durableFallback];
    }

    const wellnessPool = pool.filter((c) => c.vertical === 'wellness');
    const currentIsPet = Boolean(currentCard && isPetNutritionSlug(currentCard.slug));
    const petCards = wellnessPool.filter((c) => isPetNutritionSlug(c.slug));
    const humanCards = wellnessPool.filter((c) => !isPetNutritionSlug(c.slug));

    const orderedHuman = preferredPillar
      ? [
          ...humanCards.filter((c) => c.pillar === preferredPillar),
          ...humanCards.filter((c) => c.pillar !== preferredPillar),
        ]
      : humanCards;

    return currentIsPet
      ? [...petCards, ...orderedHuman]
      : [...orderedHuman, ...petCards];
  };

  const primaryPool = all.filter((c) => !excludedSet.has(c.href));
  const primary = selectVerticalCandidates(primaryPool);
  if (primary.length >= count || excludedSet.size <= 1) {
    return primary.slice(0, count);
  }

  // Safe vertical-isolated fallback only if a tiny catalog has fewer than `count` non-cluster items
  const seen = new Set(primary.map((c) => c.href));
  const topUp = selectVerticalCandidates(all).filter((c) => !seen.has(c.href));
  return [...primary, ...topUp].slice(0, count);
}

export function getArticlesByAuthor(authorSlug: string): {
  authored: UnifiedEditorialCard[];
  reviewed: UnifiedEditorialCard[];
} {
  const authored: UnifiedEditorialCard[] = [
    ...guides.filter((g) => g.authorSlug === authorSlug).map(toUnifiedCardFromGuide),
    ...reviews.filter((r) => r.authorSlug === authorSlug).map(toUnifiedCardFromReview),
    ...comparisons.filter((c) => c.authorSlug === authorSlug).map(toUnifiedCardFromCompare),
    ...blogs.filter((b) => b.authorSlug === authorSlug).map(toUnifiedCardFromBlog),
  ];

  const reviewed: UnifiedEditorialCard[] = [
    ...guides.filter((g) => g.reviewerSlug === authorSlug).map(toUnifiedCardFromGuide),
    ...reviews.filter((r) => r.reviewerSlug === authorSlug).map(toUnifiedCardFromReview),
    ...comparisons.filter((c) => c.reviewerSlug === authorSlug).map(toUnifiedCardFromCompare),
    ...blogs.filter((b) => b.reviewerSlug === authorSlug).map(toUnifiedCardFromBlog),
  ];

  return { authored, reviewed };
}

export interface SearchIndexEntry {
  href: string;
  kind: 'guide' | 'review' | 'compare' | 'blog' | 'product' | 'tool';
  badge: string;
  title: string;
  subtitle: string;
  pillarName: string;
  keywords: string;
}

export function buildSearchIndex(): SearchIndexEntry[] {
  const entries: SearchIndexEntry[] = [];

  for (const card of getAllUnifiedCards()) {
    const guideMatch =
      card.kind === 'guide' ? guides.find((g) => g.slug === card.slug) : undefined;
    const reviewMatch =
      card.kind === 'review' ? reviews.find((r) => r.slug === card.slug) : undefined;
    const guideExtra = guideMatch
      ? `${guideMatch.products
          .map((p) => `${formatProductDisplayName(p.brand, p.name)} ${p.specs.map((s) => s.value).join(' ')}`)
          .join(' ')}`
      : reviewMatch
        ? `${formatProductDisplayName(reviewMatch.product.brand, reviewMatch.product.name)} ${reviewMatch.product.sku ?? ''} ${reviewMatch.product.mpn ?? ''} ${reviewMatch.product.specs.map((s) => s.value).join(' ')}`
        : '';

    entries.push({
      href: card.href,
      kind: card.kind,
      badge: card.eyebrow,
      title: card.title,
      subtitle: card.sapo,
      pillarName: card.pillarName,
      keywords:
        `${card.title} ${card.sapo} ${card.eyebrow} ${card.slug.replace(/-/g, ' ')} ${card.pillarName} ${card.authorName} ${guideExtra}`.toLowerCase(),
    });
  }

  for (const tool of getAllTools()) {
    const card = toUnifiedCardFromTool(tool);
    const optionText = tool.productOptions
      .map((opt) => `${opt.brand} ${opt.name} ${opt.keyMetric}`)
      .join(' ');
    entries.push({
      href: card.href,
      kind: 'tool',
      badge: card.eyebrow,
      title: card.title,
      subtitle: card.sapo,
      pillarName: card.pillarName,
      keywords:
        `${card.title} ${card.sapo} ${card.eyebrow} ${card.slug.replace(/-/g, ' ')} ${card.pillarName} ${card.authorName} calculator checker tool ${optionText}`.toLowerCase(),
    });
  }

  for (const guide of guides) {
    const pillar = getPillarBySlug(guide.pillar);
    for (const product of guide.products) {
      const specText = product.specs.map((s) => `${s.label} ${s.value}`).join(' ');
      const displayTitle = formatProductDisplayName(product.brand, product.name);
      const cleanedBrand = cleanBrandName(product.brand);
      const extraBrandToken =
        cleanedBrand && !nameContainsBrand(cleanedBrand, displayTitle) ? cleanedBrand : '';
      entries.push({
        href: `/guides/${guide.slug}#product-${product.id}`,
        kind: 'product',
        badge: `RANKED #${product.rank} · ${product.bestForBadge}`,
        title: formatProductDisplayName(product.brand, product.name, ' — '),
        subtitle: `${product.priceDisplay ?? `$${product.price}`} · In "${guide.title}"`,
        pillarName: pillar?.name ?? guide.pillar,
        keywords: [
          displayTitle,
          extraBrandToken,
          product.sku ?? '',
          product.mpn ?? '',
          product.bestForBadge,
          product.subtitle,
          specText,
          guide.title,
          guide.eyebrow,
          pillar?.name ?? guide.pillar,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
      });
    }
  }

  return entries;
}

const BANNED_COUPON_CODES = new Set(['RITUAL15', 'RITUAL10', 'SAVE15', 'BENCH-2026']);
const BANNED_URL_SUBSTRINGS = [
  'ritualguide.co',
  'tag=ritualguide-20',
  'pureencapsulationspro.com',
  'B0SANTACRUZ',
  'B09TRUESEAMOSS',
  'B0AKASHASEAMOSS',
  'B0HERBALVINEYARD',
  'B0TRANSFORMATION',
  'B0SUMMERFRIDAYS',
  'B0PREQUELSPF50',
  'B08HIGHERDOSE',
  'B0BONCHARGEIR',
  'B09MOMENTOUSMG',
  'YOUR_ASIN',
  'COMPETITOR_ASIN',
];

function countWordsDeep(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'string') {
    return val.trim().split(/\s+/).filter(Boolean).length;
  }
  if (Array.isArray(val)) {
    return val.reduce((acc, item) => acc + countWordsDeep(item), 0);
  }
  if (typeof val === 'object') {
    return Object.values(val as Record<string, unknown>).reduce<number>(
      (acc, item) => acc + countWordsDeep(item),
      0,
    );
  }
  return 0;
}

function validateReadTimeBudget(
  label: string,
  actualWords: number,
  declaredMinutes: number,
  errors: string[],
): void {
  const expectedMinutes = Math.max(2, Math.round(actualWords / 225));
  if (Math.abs(declaredMinutes - expectedMinutes) > 1) {
    errors.push(
      `${label} readTimeMinutes=${declaredMinutes} diverges from rendered word count (${actualWords} words -> ~${expectedMinutes} min at 225 wpm).`,
    );
  }
}

function validateSeoFields(
  label: string,
  seoTitle: string,
  seoDescription: string,
  errors: string[],
): void {
  if (!seoTitle || seoTitle.length < 25 || seoTitle.length > 60) {
    errors.push(
      `${label} seoTitle length must be 25..60 chars (found ${seoTitle?.length ?? 0}: "${seoTitle}").`,
    );
  }
  if (!seoDescription || seoDescription.length < 135 || seoDescription.length > 155) {
    errors.push(
      `${label} seoDescription length must be 135..155 chars (found ${seoDescription?.length ?? 0}: "${seoDescription}").`,
    );
  }
}

function validateOutboundUrl(label: string, url: string, errors: string[]): void {
  if (!url.startsWith('https://')) {
    errors.push(`${label} has non-HTTPS URL "${url}".`);
  }
  for (const banned of BANNED_URL_SUBSTRINGS) {
    if (url.includes(banned)) {
      errors.push(`${label} contains banned/unverified URL token "${banned}" in "${url}".`);
    }
  }
  try {
    const parsed = new URL(url);
    if (!parsed.pathname || parsed.pathname === '/') {
      errors.push(
        `${label} links to bare homepage "${url}" instead of a specific product/collection page.`,
      );
    }
  } catch {
    errors.push(`${label} has malformed URL "${url}".`);
  }
}

/**
 * Full-Graph Data Layer Validator (`npm run validate:data` & Vitest):
 * Audits authors, 3-tier vertical cluster isolation, SEO title/description budgets,
 * verified-only coupons, clean affiliate URLs, PubMed links, and unit-economics math.
 */
export function validateContentGraph(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  validateSeoFields('siteConfig', siteConfig.seoTitle, siteConfig.seoDescription, errors);

  const validPillars = new Set<string>(siteConfig.pillars.map((p) => p.slug));
  const validAuthors = new Set<string>();
  for (const a of authors) {
    if (validAuthors.has(a.slug)) {
      errors.push(`Duplicate author slug "${a.slug}".`);
    }
    validAuthors.add(a.slug);
  }

  const guideMap = new Map<string, GuideArticle>(guides.map((g) => [g.slug, g]));
  const reviewMap = new Map<string, ReviewArticle>(reviews.map((r) => [r.slug, r]));
  const compareMap = new Map<string, CompareArticle>(comparisons.map((c) => [c.slug, c]));
  const blogMap = new Map<string, BlogArticle>(blogs.map((b) => [b.slug, b]));
  const toolMap = new Map<string, InteractiveToolArticle>(tools.map((t) => [t.slug, t]));

  const validateOptionalClusterLinks = (
    ownerLabel: string,
    ownerVertical: EditorialVertical,
    links: {
      toolSlug?: string;
      reviewSlugs?: string[];
      extraCompareSlugs?: string[];
      extraBlogSlugs?: string[];
    },
  ) => {
    if (links.toolSlug) {
      const target = toolMap.get(links.toolSlug);
      if (!target) {
        errors.push(`${ownerLabel} links to missing toolSlug "${links.toolSlug}".`);
      } else if (target.vertical !== ownerVertical) {
        errors.push(
          `${ownerLabel} (${ownerVertical}) cross-links to mismatched vertical tool "${target.slug}" (${target.vertical}).`,
        );
      }
    }
    for (const rSlug of links.reviewSlugs ?? []) {
      const target = reviewMap.get(rSlug);
      if (!target) {
        errors.push(`${ownerLabel} links to missing reviewSlug "${rSlug}".`);
      } else if (target.vertical !== ownerVertical) {
        errors.push(
          `${ownerLabel} (${ownerVertical}) cross-links to mismatched vertical review "${target.slug}" (${target.vertical}).`,
        );
      }
    }
    for (const cSlug of links.extraCompareSlugs ?? []) {
      const target = compareMap.get(cSlug);
      if (!target) {
        errors.push(`${ownerLabel} links to missing extraCompareSlug "${cSlug}".`);
      } else if (target.vertical !== ownerVertical) {
        errors.push(
          `${ownerLabel} (${ownerVertical}) cross-links to mismatched vertical compare "${target.slug}" (${target.vertical}).`,
        );
      }
    }
    for (const bSlug of links.extraBlogSlugs ?? []) {
      const target = blogMap.get(bSlug);
      if (!target) {
        errors.push(`${ownerLabel} links to missing extraBlogSlug "${bSlug}".`);
      } else if (target.vertical !== ownerVertical) {
        errors.push(
          `${ownerLabel} (${ownerVertical}) cross-links to mismatched vertical blog "${target.slug}" (${target.vertical}).`,
        );
      }
    }
  };

  const seenGuideSlugs = new Set<string>();
  for (const g of guides) {
    if (seenGuideSlugs.has(g.slug)) {
      errors.push(`Duplicate guide slug "${g.slug}".`);
    }
    seenGuideSlugs.add(g.slug);

    validateSeoFields(`Guide "${g.slug}"`, g.seoTitle, g.seoDescription, errors);

    if (!validPillars.has(g.pillar)) {
      errors.push(`Guide "${g.slug}" uses unknown pillar "${g.pillar}".`);
    }
    if (!validAuthors.has(g.authorSlug)) {
      errors.push(`Guide "${g.slug}" references missing author "${g.authorSlug}".`);
    }
    if (!g.reviewerSlug) {
      errors.push(`Guide "${g.slug}" is missing reviewerSlug for dual-desk E-E-A-T verification.`);
    } else if (!validAuthors.has(g.reviewerSlug)) {
      errors.push(`Guide "${g.slug}" references missing reviewer "${g.reviewerSlug}".`);
    } else if (g.reviewerSlug === g.authorSlug) {
      errors.push(`Guide "${g.slug}" reviewerSlug must differ from authorSlug ("${g.authorSlug}").`);
    }

    const linkedCompare = compareMap.get(g.clusterLinks.compareSlug);
    if (!linkedCompare) {
      errors.push(`Guide "${g.slug}" links to missing compareSlug "${g.clusterLinks.compareSlug}".`);
    } else if (linkedCompare.vertical !== g.vertical) {
      errors.push(
        `Guide "${g.slug}" (${g.vertical}) cross-links to mismatched vertical compare "${linkedCompare.slug}" (${linkedCompare.vertical}).`,
      );
    }

    const linkedBlog = blogMap.get(g.clusterLinks.blogSlug);
    if (!linkedBlog) {
      errors.push(`Guide "${g.slug}" links to missing blogSlug "${g.clusterLinks.blogSlug}".`);
    } else if (linkedBlog.vertical !== g.vertical) {
      errors.push(
        `Guide "${g.slug}" (${g.vertical}) cross-links to mismatched vertical blog "${linkedBlog.slug}" (${linkedBlog.vertical}).`,
      );
    }

    validateOptionalClusterLinks(`Guide "${g.slug}"`, g.vertical, g.clusterLinks);

    if (g.studyFinding) {
      if (!g.studyFinding.pubmedUrl.startsWith('https://pubmed.ncbi.nlm.nih.gov/')) {
        errors.push(`Guide "${g.slug}" studyFinding must link to https://pubmed.ncbi.nlm.nih.gov/.`);
      }
      const numericPmid = g.studyFinding.pmid.replace(/^PMID:\s*/i, '').trim();
      if (!g.studyFinding.pubmedUrl.includes(numericPmid)) {
        errors.push(
          `Guide "${g.slug}" studyFinding pmid "${g.studyFinding.pmid}" does not match URL "${g.studyFinding.pubmedUrl}".`,
        );
      }
      for (const extraUrl of g.studyFinding.additionalCitations ?? []) {
        if (!/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/?$/.test(extraUrl)) {
          errors.push(
            `Guide "${g.slug}" studyFinding additionalCitation "${extraUrl}" must be a canonical PubMed URL.`,
          );
        }
      }
    } else if (g.guideType !== 'durable') {
      errors.push(`Consumable Guide "${g.slug}" must include a verified PubMed studyFinding.`);
    }

    if (g.products.length === 0) {
      errors.push(`Guide "${g.slug}" has zero products.`);
    }
    const guideWords = countWordsDeep([
      g.title,
      g.sapo,
      g.testingStatLine,
      g.heroCaption,
      g.shortVersionPicks,
      g.introDropCapParagraph,
      g.introParagraphs,
      g.editorsPickSpotlight,
      g.keyTakeaways,
      g.compatibilityGate,
      g.beforeYouCheckout,
      g.ownerFeedback,
      g.medicalDisclaimer,
      g.testingMethodology,
      g.products.map((p) => [
        p.bestForBadge,
        p.name,
        p.subtitle,
        p.specs,
        p.scoreBreakdown,
        p.whyWeLikeIt,
        p.editorialParagraphs,
        p.testerLog,
        p.pros,
        p.cons,
        p.subscriptionNote,
      ]),
      g.hardwareComparisonMatrix,
      g.competitionSection,
      g.ritualTimeline,
      g.studyFinding,
      g.bottomLine,
      g.faqs,
    ]);
    validateReadTimeBudget(`Guide "${g.slug}"`, guideWords, g.readTimeMinutes, errors);

    if (g.beforeYouCheckout && g.beforeYouCheckout.items.length < 4) {
      errors.push(`Guide "${g.slug}" beforeYouCheckout must list at least 4 checkout facts.`);
    }
    if (
      g.ownerFeedback &&
      (g.ownerFeedback.praise.length < 2 || g.ownerFeedback.complaints.length < 2)
    ) {
      errors.push(
        `Guide "${g.slug}" ownerFeedback must include at least 2 praise points and 2 complaints.`,
      );
    }

    if (g.testingMethodology.paragraphs.length < 2) {
      errors.push(`Guide "${g.slug}" testingMethodology must contain at least 2 paragraphs.`);
    }
    if (!g.competitionSection || g.competitionSection.eliminated.length < 3) {
      errors.push(
        `Guide "${g.slug}" must include a competitionSection with at least 3 evaluated rivals.`,
      );
    }

    const seenIds = new Set<string>();
    const seenRanks = new Set<number>();
    let prevScore = Number.POSITIVE_INFINITY;
    for (const p of g.products) {
      if (seenIds.has(p.id)) {
        errors.push(`Duplicate product id "${p.id}" in "${g.slug}".`);
      }
      seenIds.add(p.id);
      if (seenRanks.has(p.rank)) {
        errors.push(`Duplicate product rank #${p.rank} in "${g.slug}".`);
      }
      seenRanks.add(p.rank);

      if (stripLeadingBrand(p.brand, p.name) !== p.name.trim()) {
        errors.push(
          `Product "${p.id}" in "${g.slug}" repeats brand "${p.brand}" at the start of name "${p.name}".`,
        );
      }
      if (/\b(also tested|bench-tested|hands-on)\b/i.test(p.bestForBadge)) {
        errors.push(
          `Product "${p.id}" in "${g.slug}" bestForBadge "${p.bestForBadge}" makes a false hands-on/tested claim on a desk audit.`,
        );
      }

      const proseWordCount = countWordsDeep([p.whyWeLikeIt, p.editorialParagraphs]);
      if (proseWordCount < 160) {
        errors.push(
          `Product "${p.id}" in "${g.slug}" editorial prose is too thin (${proseWordCount} words; expected >= 160 words).`,
        );
      }

      if (!isValidCalibratedScore(p.overallScore)) {
        errors.push(
          `Product "${p.id}" in "${g.slug}" overallScore (${p.overallScore}) must fall within calibrated ${CALIBRATED_SCORE_MIN.toFixed(1)}..${CALIBRATED_SCORE_MAX.toFixed(1)} range.`,
        );
      } else {
        if (p.overallScore > prevScore) {
          errors.push(
            `Product "${p.id}" (#${p.rank}, score ${p.overallScore}) in "${g.slug}" exceeds higher-ranked product score (${prevScore}).`,
          );
        }
        prevScore = p.overallScore;
      }

      if (!p.scoreBreakdown || p.scoreBreakdown.length < 3) {
        errors.push(`Product "${p.id}" in "${g.slug}" must define weighted scoreBreakdown.`);
      } else {
        const weightSum = p.scoreBreakdown.reduce((acc, s) => acc + (s.weight ?? 0), 0);
        if (weightSum !== 100) {
          errors.push(
            `Product "${p.id}" in "${g.slug}" scoreBreakdown weights must sum to 100 (found ${weightSum}).`,
          );
        }
        const exactWeightedAvg =
          p.scoreBreakdown.reduce((acc, s) => acc + s.score * (s.weight ?? 0), 0) /
          Math.max(1, weightSum);
        const computedOverall = Number(exactWeightedAvg.toFixed(1));
        if (
          typeof p.overallScore !== 'number' ||
          Math.abs(computedOverall - p.overallScore) >= 0.001
        ) {
          errors.push(
            `Product "${p.id}" in "${g.slug}" overallScore (${p.overallScore}) != weighted criteria sum (${computedOverall}, exact=${exactWeightedAvg.toFixed(4)}).`,
          );
        }
      }

      if (p.couponCode) {
        if (BANNED_COUPON_CODES.has(p.couponCode.toUpperCase())) {
          errors.push(`Product "${p.id}" in "${g.slug}" contains unverified placeholder coupon "${p.couponCode}".`);
        }
        if (p.couponVerified !== true) {
          errors.push(`Product "${p.id}" in "${g.slug}" sets couponCode without couponVerified: true.`);
        }
      }

      if (p.ctas.length < 1 || p.ctas.length > 4) {
        errors.push(`Product "${p.id}" in "${g.slug}" must have 1..4 CTAs (found ${p.ctas.length}).`);
      }
      for (const cta of p.ctas) {
        validateOutboundUrl(`Product "${p.id}" in "${g.slug}" CTA`, cta.url, errors);
        if (cta.label.trim().startsWith('$')) {
          errors.push(
            `Product "${p.id}" in "${g.slug}" CTA label "${cta.label}" hardcodes a volatile price; use "Check Price at [Brand]".`,
          );
        }
      }
      if (!p.imageUrl || !p.imageUrl.endsWith('.webp')) {
        errors.push(`Product "${p.id}" in "${g.slug}" must include a verified .webp studio imageUrl.`);
      } else if (!IMAGE_DIMENSIONS[p.imageUrl]) {
        errors.push(`Product "${p.id}" in "${g.slug}" imageUrl "${p.imageUrl}" is missing from IMAGE_DIMENSIONS.`);
      }
      if (!p.photoCredit) {
        errors.push(`Product "${p.id}" in "${g.slug}" must set photoCredit.`);
      }
      if (p.price <= 0) {
        errors.push(`Product "${p.id}" in "${g.slug}" must have a positive price.`);
      }
    }

    if (g.heroImageUrl && !(g.heroPhotoCredit || g.products[0]?.brand)) {
      errors.push(`Guide "${g.slug}" sets heroImageUrl without heroPhotoCredit.`);
    }

    if (g.hardwareComparisonMatrix) {
      for (const row of g.hardwareComparisonMatrix.rows) {
        validateOutboundUrl(
          `Guide "${g.slug}" hardwareComparisonMatrix row "${row.modelName}"`,
          row.ctaUrl,
          errors,
        );
        if (row.ctaLabel?.trim().startsWith('$')) {
          errors.push(
            `Guide "${g.slug}" hardwareComparisonMatrix row "${row.modelName}" ctaLabel "${row.ctaLabel}" hardcodes a price.`,
          );
        }
      }
    }

    if (!seenIds.has(g.editorsPickSpotlight.productId)) {
      errors.push(
        `Guide "${g.slug}" editorsPickSpotlight.productId "${g.editorsPickSpotlight.productId}" does not match any product id.`,
      );
    }

    for (const pick of g.shortVersionPicks) {
      if (pick.ctaLabel && pick.ctaLabel.trim().startsWith('$')) {
        errors.push(
          `Guide "${g.slug}" shortVersionPick "${pick.productName}" ctaLabel "${pick.ctaLabel}" hardcodes a price.`,
        );
      }
      const matched = g.products.find(
        (p) =>
          p.id === pick.productId ||
          `product-${p.id}` === pick.anchorId,
      );
      if (!matched) {
        errors.push(
          `Guide "${g.slug}" shortVersionPick "${pick.productName}" does not resolve to any product id/anchor in products.`,
        );
      }
      const resolvedUrl = pick.ctaUrl ?? matched?.ctas[0]?.url ?? '';
      validateOutboundUrl(`Guide "${g.slug}" shortVersionPick "${pick.productName}"`, resolvedUrl, errors);

      if (matched && pick.unitMetric) {
        const autoUnit = calculateProductUnitCost(matched).formattedUnitCost;
        if (
          autoUnit &&
          pick.unitMetric.startsWith('$') &&
          matched.servingsPerContainer &&
          !pick.unitMetric.startsWith(`$${(Math.round((matched.price / matched.servingsPerContainer) * 100) / 100).toFixed(2)}`)
        ) {
          errors.push(
            `Guide "${g.slug}" shortVersionPick "${pick.productName}" unitMetric "${pick.unitMetric}" contradicts computed unit cost "${autoUnit}".`,
          );
        }
      }
    }
  }

  const seenCompareSlugs = new Set<string>();
  for (const c of comparisons) {
    if (seenCompareSlugs.has(c.slug)) {
      errors.push(`Duplicate compare slug "${c.slug}".`);
    }
    seenCompareSlugs.add(c.slug);

    validateSeoFields(`Compare "${c.slug}"`, c.seoTitle, c.seoDescription, errors);

    if (!validPillars.has(c.pillar)) {
      errors.push(`Compare "${c.slug}" uses unknown pillar "${c.pillar}".`);
    }
    if (!validAuthors.has(c.authorSlug)) {
      errors.push(`Compare "${c.slug}" references missing author "${c.authorSlug}".`);
    }
    if (!c.reviewerSlug) {
      errors.push(`Compare "${c.slug}" is missing reviewerSlug for dual-desk E-E-A-T verification.`);
    } else if (!validAuthors.has(c.reviewerSlug)) {
      errors.push(`Compare "${c.slug}" references missing reviewer "${c.reviewerSlug}".`);
    } else if (c.reviewerSlug === c.authorSlug) {
      errors.push(`Compare "${c.slug}" reviewerSlug must differ from authorSlug ("${c.authorSlug}").`);
    }

    const parentGuide = guideMap.get(c.clusterLinks.guideSlug);
    if (!parentGuide) {
      errors.push(`Compare "${c.slug}" links to missing guideSlug "${c.clusterLinks.guideSlug}".`);
    } else if (parentGuide.vertical !== c.vertical) {
      errors.push(
        `Compare "${c.slug}" (${c.vertical}) cross-links to mismatched vertical guide "${parentGuide.slug}" (${parentGuide.vertical}).`,
      );
    }

    const siblingBlog = blogMap.get(c.clusterLinks.blogSlug);
    if (!siblingBlog) {
      errors.push(`Compare "${c.slug}" links to missing blogSlug "${c.clusterLinks.blogSlug}".`);
    } else if (siblingBlog.vertical !== c.vertical) {
      errors.push(
        `Compare "${c.slug}" (${c.vertical}) cross-links to mismatched vertical blog "${siblingBlog.slug}" (${siblingBlog.vertical}).`,
      );
    }

    validateOptionalClusterLinks(`Compare "${c.slug}"`, c.vertical, c.clusterLinks);

    for (const [label, contender] of [
      ['contenderA', c.contenderA],
      ['contenderB', c.contenderB],
    ] as const) {
      if (stripLeadingBrand(contender.brand, contender.name) !== contender.name.trim()) {
        errors.push(
          `Compare "${c.slug}" ${label} repeats brand "${contender.brand}" at the start of name "${contender.name}".`,
        );
      }
      validateOutboundUrl(`Compare "${c.slug}" ${label}`, contender.ctaUrl, errors);
      if (contender.ctaLabel.trim().startsWith('$')) {
        errors.push(
          `Compare "${c.slug}" ${label} ctaLabel "${contender.ctaLabel}" hardcodes a volatile price; use "Check Price at [Brand]".`,
        );
      }
      if (!contender.imageUrl || !contender.imageUrl.endsWith('.webp')) {
        errors.push(`Compare "${c.slug}" ${label} must include a verified .webp studio imageUrl.`);
      } else if (!IMAGE_DIMENSIONS[contender.imageUrl]) {
        errors.push(
          `Compare "${c.slug}" ${label} imageUrl "${contender.imageUrl}" is missing from IMAGE_DIMENSIONS.`,
        );
      }
      if (!contender.photoCredit) {
        errors.push(`Compare "${c.slug}" ${label} must set photoCredit.`);
      }
      const scoreMatch = contender.labScore.match(/(\d+(?:\.\d+)?)/);
      const numericScore = scoreMatch ? parseFloat(scoreMatch[1]) : Number.NaN;
      if (!isValidCalibratedScore(numericScore)) {
        errors.push(
          `Compare "${c.slug}" ${label} labScore "${contender.labScore}" must fall within calibrated ${CALIBRATED_SCORE_MIN.toFixed(1)}..${CALIBRATED_SCORE_MAX.toFixed(1)} range.`,
        );
      }
      if (contender.couponCode) {
        if (BANNED_COUPON_CODES.has(contender.couponCode.toUpperCase())) {
          errors.push(`Compare "${c.slug}" ${label} contains placeholder coupon "${contender.couponCode}".`);
        }
        if (contender.couponVerified !== true) {
          errors.push(`Compare "${c.slug}" ${label} sets couponCode without couponVerified: true.`);
        }
      }
    }

    const compareWords = countWordsDeep([
      c.title,
      c.sapo,
      c.quickVerdictSummary,
      c.correctionNote,
      c.contenderA,
      c.contenderB,
      c.introDropCapParagraph,
      c.introParagraphs,
      c.headToHeadRows,
      c.ingredientSpotlights,
      c.prosCons,
      c.chooseThisIf,
      c.finalVerdict,
      c.faqs,
    ]);
    validateReadTimeBudget(`Compare "${c.slug}"`, compareWords, c.readTimeMinutes, errors);
  }

  const seenBlogSlugs = new Set<string>();
  for (const b of blogs) {
    if (seenBlogSlugs.has(b.slug)) {
      errors.push(`Duplicate blog slug "${b.slug}".`);
    }
    seenBlogSlugs.add(b.slug);

    validateSeoFields(`Blog "${b.slug}"`, b.seoTitle, b.seoDescription, errors);

    if (!validPillars.has(b.pillar)) {
      errors.push(`Blog "${b.slug}" uses unknown pillar "${b.pillar}".`);
    }
    if (!validAuthors.has(b.authorSlug)) {
      errors.push(`Blog "${b.slug}" references missing author "${b.authorSlug}".`);
    }
    if (!b.reviewerSlug) {
      errors.push(`Blog "${b.slug}" is missing reviewerSlug for dual-desk E-E-A-T verification.`);
    } else if (!validAuthors.has(b.reviewerSlug)) {
      errors.push(`Blog "${b.slug}" references missing reviewer "${b.reviewerSlug}".`);
    } else if (b.reviewerSlug === b.authorSlug) {
      errors.push(`Blog "${b.slug}" reviewerSlug must differ from authorSlug ("${b.authorSlug}").`);
    }

    const siblingCompare = compareMap.get(b.clusterLinks.compareSlug);
    if (!siblingCompare) {
      errors.push(`Blog "${b.slug}" links to missing compareSlug "${b.clusterLinks.compareSlug}".`);
    } else if (siblingCompare.vertical !== b.vertical) {
      errors.push(
        `Blog "${b.slug}" (${b.vertical}) cross-links to mismatched vertical compare "${siblingCompare.slug}" (${siblingCompare.vertical}).`,
      );
    }

    const parentGuide = guideMap.get(b.clusterLinks.guideSlug);
    if (!parentGuide) {
      errors.push(`Blog "${b.slug}" links to missing guideSlug "${b.clusterLinks.guideSlug}".`);
    } else if (parentGuide.vertical !== b.vertical) {
      errors.push(
        `Blog "${b.slug}" (${b.vertical}) cross-links to mismatched vertical guide "${parentGuide.slug}" (${parentGuide.vertical}).`,
      );
    }

    validateOptionalClusterLinks(`Blog "${b.slug}"`, b.vertical, b.clusterLinks);

    if (b.studyFinding) {
      if (!b.studyFinding.pubmedUrl.startsWith('https://pubmed.ncbi.nlm.nih.gov/')) {
        errors.push(`Blog "${b.slug}" studyFinding must link to https://pubmed.ncbi.nlm.nih.gov/.`);
      }
      const numericPmid = b.studyFinding.pmid.replace(/^PMID:\s*/i, '').trim();
      if (!b.studyFinding.pubmedUrl.includes(numericPmid)) {
        errors.push(
          `Blog "${b.slug}" studyFinding pmid "${b.studyFinding.pmid}" does not match URL "${b.studyFinding.pubmedUrl}".`,
        );
      }
      for (const extraUrl of b.studyFinding.additionalCitations ?? []) {
        if (!/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/?$/.test(extraUrl)) {
          errors.push(
            `Blog "${b.slug}" studyFinding additionalCitation "${extraUrl}" must be a canonical PubMed URL.`,
          );
        }
      }
    }

    if (b.heroImageUrl && !b.heroPhotoCredit) {
      errors.push(`Blog "${b.slug}" sets heroImageUrl without heroPhotoCredit.`);
    }

    const blogWords = countWordsDeep([
      b.title,
      b.sapo,
      b.heroCaption,
      b.introDropCapParagraph,
      b.keyTakeaways,
      b.medicalDisclaimer,
      b.sections,
      b.studyFinding,
      b.faqs,
    ]);
    validateReadTimeBudget(`Blog "${b.slug}"`, blogWords, b.readTimeMinutes, errors);
  }

  const seenReviewSlugs = new Set<string>();
  const seenReviewProductIds = new Set<string>();
  for (const r of reviews) {
    if (seenReviewSlugs.has(r.slug)) {
      errors.push(`Duplicate review slug "${r.slug}".`);
    }
    seenReviewSlugs.add(r.slug);

    if (seenReviewProductIds.has(r.productId)) {
      errors.push(`Duplicate review productId "${r.productId}" on "${r.slug}".`);
    }
    seenReviewProductIds.add(r.productId);

    validateSeoFields(`Review "${r.slug}"`, r.seoTitle, r.seoDescription, errors);

    if (!validPillars.has(r.pillar)) {
      errors.push(`Review "${r.slug}" uses unknown pillar "${r.pillar}".`);
    }
    if (!validAuthors.has(r.authorSlug)) {
      errors.push(`Review "${r.slug}" references missing author "${r.authorSlug}".`);
    }
    if (!r.reviewerSlug) {
      errors.push(`Review "${r.slug}" is missing reviewerSlug for dual-desk E-E-A-T verification.`);
    } else if (!validAuthors.has(r.reviewerSlug)) {
      errors.push(`Review "${r.slug}" references missing reviewer "${r.reviewerSlug}".`);
    } else if (r.reviewerSlug === r.authorSlug) {
      errors.push(`Review "${r.slug}" reviewerSlug must differ from authorSlug ("${r.authorSlug}").`);
    }

    const parentGuide = guideMap.get(r.clusterLinks.guideSlug);
    if (!parentGuide) {
      errors.push(`Review "${r.slug}" links to missing guideSlug "${r.clusterLinks.guideSlug}".`);
    } else {
      if (parentGuide.vertical !== r.vertical) {
        errors.push(
          `Review "${r.slug}" (${r.vertical}) cross-links to mismatched vertical guide "${parentGuide.slug}" (${parentGuide.vertical}).`,
        );
      }
      if (!parentGuide.products.some((p) => p.id === r.productId)) {
        errors.push(
          `Review "${r.slug}" productId "${r.productId}" does not resolve inside parentGuide "${parentGuide.slug}".`,
        );
      }
    }

    const siblingCompare = compareMap.get(r.clusterLinks.compareSlug);
    if (!siblingCompare) {
      errors.push(`Review "${r.slug}" links to missing compareSlug "${r.clusterLinks.compareSlug}".`);
    } else if (siblingCompare.vertical !== r.vertical) {
      errors.push(
        `Review "${r.slug}" (${r.vertical}) cross-links to mismatched vertical compare "${siblingCompare.slug}" (${siblingCompare.vertical}).`,
      );
    }

    const siblingBlog = blogMap.get(r.clusterLinks.blogSlug);
    if (!siblingBlog) {
      errors.push(`Review "${r.slug}" links to missing blogSlug "${r.clusterLinks.blogSlug}".`);
    } else if (siblingBlog.vertical !== r.vertical) {
      errors.push(
        `Review "${r.slug}" (${r.vertical}) cross-links to mismatched vertical blog "${siblingBlog.slug}" (${siblingBlog.vertical}).`,
      );
    }

    validateOptionalClusterLinks(`Review "${r.slug}"`, r.vertical, r.clusterLinks);

    const p = r.product;
    if (p.id !== r.productId) {
      errors.push(
        `Review "${r.slug}" product.id "${p.id}" does not match productId "${r.productId}".`,
      );
    }
    if (!isValidCalibratedScore(p.overallScore)) {
      errors.push(
        `Review "${r.slug}" product overallScore (${p.overallScore}) must fall within calibrated ${CALIBRATED_SCORE_MIN.toFixed(1)}..${CALIBRATED_SCORE_MAX.toFixed(1)} range.`,
      );
    }
    if (!p.scoreBreakdown || p.scoreBreakdown.length < 3) {
      errors.push(`Review "${r.slug}" product must define weighted scoreBreakdown.`);
    } else {
      const weightSum = p.scoreBreakdown.reduce((acc, s) => acc + (s.weight ?? 0), 0);
      if (weightSum !== 100) {
        errors.push(
          `Review "${r.slug}" product scoreBreakdown weights must sum to 100 (found ${weightSum}).`,
        );
      }
      const exactWeightedAvg =
        p.scoreBreakdown.reduce((acc, s) => acc + s.score * (s.weight ?? 0), 0) /
        Math.max(1, weightSum);
      const computedOverall = Number(exactWeightedAvg.toFixed(1));
      if (
        typeof p.overallScore !== 'number' ||
        Math.abs(computedOverall - p.overallScore) >= 0.001
      ) {
        errors.push(
          `Review "${r.slug}" product overallScore (${p.overallScore}) != weighted criteria sum (${computedOverall}, exact=${exactWeightedAvg.toFixed(4)}).`,
        );
      }
    }

    if (!p.imageUrl || !p.imageUrl.endsWith('.webp')) {
      errors.push(`Review "${r.slug}" product must include a verified .webp studio imageUrl.`);
    } else if (!IMAGE_DIMENSIONS[p.imageUrl]) {
      errors.push(
        `Review "${r.slug}" product imageUrl "${p.imageUrl}" is missing from IMAGE_DIMENSIONS.`,
      );
    }
    for (const extraImg of [
      ...(p.galleryImages?.map((s) => s.url) ?? []),
      ...(p.motionReelSlides?.map((s) => s.url) ?? []),
      ...(p.officialVideoEmbed?.posterUrl ? [p.officialVideoEmbed.posterUrl] : []),
    ]) {
      if (!extraImg.endsWith('.webp') || !IMAGE_DIMENSIONS[extraImg]) {
        errors.push(
          `Review "${r.slug}" product media "${extraImg}" must be a verified .webp present in IMAGE_DIMENSIONS.`,
        );
      }
    }
    if (!p.photoCredit) {
      errors.push(`Review "${r.slug}" product must set photoCredit.`);
    }
    if (p.price <= 0) {
      errors.push(`Review "${r.slug}" product must have a positive price.`);
    }
    if (p.couponCode) {
      if (BANNED_COUPON_CODES.has(p.couponCode.toUpperCase())) {
        errors.push(
          `Review "${r.slug}" contains unverified placeholder coupon "${p.couponCode}".`,
        );
      }
      if (p.couponVerified !== true) {
        errors.push(
          `Review "${r.slug}" sets couponCode without couponVerified: true.`,
        );
      }
    }
    if (p.ctas.length < 1 || p.ctas.length > 4) {
      errors.push(`Review "${r.slug}" product must have 1..4 CTAs (found ${p.ctas.length}).`);
    }
    for (const cta of p.ctas) {
      validateOutboundUrl(`Review "${r.slug}" CTA`, cta.url, errors);
      if (cta.label.trim().startsWith('$')) {
        errors.push(
          `Review "${r.slug}" CTA label "${cta.label}" hardcodes a volatile price; use "Check Price at [Brand]".`,
        );
      }
    }

    if (r.studyFinding) {
      if (!r.studyFinding.pubmedUrl.startsWith('https://pubmed.ncbi.nlm.nih.gov/')) {
        errors.push(`Review "${r.slug}" studyFinding must link to https://pubmed.ncbi.nlm.nih.gov/.`);
      }
      const numericPmid = r.studyFinding.pmid.replace(/^PMID:\s*/i, '').trim();
      if (!r.studyFinding.pubmedUrl.includes(numericPmid)) {
        errors.push(
          `Review "${r.slug}" studyFinding pmid "${r.studyFinding.pmid}" does not match URL "${r.studyFinding.pubmedUrl}".`,
        );
      }
      for (const extraUrl of r.studyFinding.additionalCitations ?? []) {
        if (!/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/?$/.test(extraUrl)) {
          errors.push(
            `Review "${r.slug}" studyFinding additionalCitation "${extraUrl}" must be a canonical PubMed URL.`,
          );
        }
      }
    } else if (r.guideType !== 'durable') {
      errors.push(`Consumable Review "${r.slug}" must include a verified PubMed studyFinding.`);
    }

    if (r.sections.length < 4) {
      errors.push(`Review "${r.slug}" must include at least 4 analytical sections.`);
    }
    const reservedReviewIds = new Set<string>([
      'product-audit',
      'before-you-checkout',
      'owner-feedback',
      'alternatives',
      'bottom-line',
      'faq',
      'clinical-evidence',
      'compatibility-gate',
      `product-${r.productId}`,
    ]);
    const seenSectionIds = new Set<string>();
    for (const sec of r.sections) {
      if (!sec.id || seenSectionIds.has(sec.id)) {
        errors.push(`Review "${r.slug}" has missing or duplicate section id "${sec.id}".`);
      }
      if (reservedReviewIds.has(sec.id)) {
        errors.push(
          `Review "${r.slug}" section id "${sec.id}" collides with a reserved page DOM id.`,
        );
      }
      seenSectionIds.add(sec.id);
    }
    if (r.alternatives.length < 3) {
      errors.push(`Review "${r.slug}" must include at least 3 honest alternatives.`);
    }
    for (const alt of r.alternatives) {
      if (alt.href && !alt.href.startsWith('/') && !alt.href.startsWith('https://')) {
        errors.push(
          `Review "${r.slug}" alternative "${alt.name}" href "${alt.href}" must start with "/" or "https://".`,
        );
      }
    }
    const verdictRationaleWords = countWordsDeep(r.executiveVerdict.rationale);
    if (verdictRationaleWords < 40 || verdictRationaleWords > 55) {
      errors.push(
        `Review "${r.slug}" executiveVerdict.rationale must be 40..55 words (found ${verdictRationaleWords}).`,
      );
    }
    if (r.faqs.length < 4) {
      errors.push(`Review "${r.slug}" must include at least 4 buyer FAQs.`);
    }

    if (r.beforeYouCheckout && r.beforeYouCheckout.items.length < 4) {
      errors.push(`Review "${r.slug}" beforeYouCheckout must list at least 4 checkout facts.`);
    }
    if (
      r.ownerFeedback &&
      (r.ownerFeedback.praise.length < 2 || r.ownerFeedback.complaints.length < 2)
    ) {
      errors.push(
        `Review "${r.slug}" ownerFeedback must include at least 2 praise points and 2 complaints.`,
      );
    }

    const reviewWords = countWordsDeep([
      r.title,
      r.sapo,
      r.executiveVerdict,
      r.compatibilityGate,
      r.beforeYouCheckout,
      r.ownerFeedback,
      r.medicalDisclaimer,
      r.keyTakeaways,
      r.introDropCapParagraph,
      r.sections,
      r.alternatives,
      r.studyFinding,
      r.bottomLine,
      r.faqs,
      [
        p.bestForBadge,
        p.name,
        p.subtitle,
        p.specs,
        p.scoreBreakdown,
        p.testerLog,
        p.pros,
        p.cons,
        p.subscriptionNote,
      ],
    ]);
    if (reviewWords < 1200) {
      errors.push(
        `Review "${r.slug}" word count is too thin (${reviewWords} words; expected >= 1200 words).`,
      );
    }
    validateReadTimeBudget(`Review "${r.slug}"`, reviewWords, r.readTimeMinutes, errors);
  }

  const BANNED_DSHEA_RE =
    /\b(turkesterone|nmn|nicotinamide|testosterone|libido|erectile|hormone|alzheimer|anabolic|steroid|bpc-157|sarms|kratom|ashwagandha|tongkat|fadogia)\b/i;

  const seenToolSlugs = new Set<string>();
  for (const t of tools) {
    if (seenToolSlugs.has(t.slug)) {
      errors.push(`Duplicate tool slug "${t.slug}".`);
    }
    seenToolSlugs.add(t.slug);

    validateSeoFields(`Tool "${t.slug}"`, t.seoTitle, t.seoDescription, errors);

    if (!validPillars.has(t.pillar)) {
      errors.push(`Tool "${t.slug}" uses unknown pillar "${t.pillar}".`);
    }
    if (!validAuthors.has(t.authorSlug)) {
      errors.push(`Tool "${t.slug}" references missing author "${t.authorSlug}".`);
    }
    if (!t.reviewerSlug) {
      errors.push(`Tool "${t.slug}" is missing reviewerSlug for dual-desk E-E-A-T verification.`);
    } else if (!validAuthors.has(t.reviewerSlug)) {
      errors.push(`Tool "${t.slug}" references missing reviewer "${t.reviewerSlug}".`);
    } else if (t.reviewerSlug === t.authorSlug) {
      errors.push(`Tool "${t.slug}" reviewerSlug must differ from authorSlug ("${t.authorSlug}").`);
    }

    const parentGuide = guideMap.get(t.clusterLinks.guideSlug);
    if (!parentGuide) {
      errors.push(`Tool "${t.slug}" links to missing guideSlug "${t.clusterLinks.guideSlug}".`);
    } else if (parentGuide.vertical !== t.vertical) {
      errors.push(
        `Tool "${t.slug}" (${t.vertical}) cross-links to mismatched vertical guide "${parentGuide.slug}" (${parentGuide.vertical}).`,
      );
    }

    const siblingCompare = compareMap.get(t.clusterLinks.compareSlug);
    if (!siblingCompare) {
      errors.push(`Tool "${t.slug}" links to missing compareSlug "${t.clusterLinks.compareSlug}".`);
    } else if (siblingCompare.vertical !== t.vertical) {
      errors.push(
        `Tool "${t.slug}" (${t.vertical}) cross-links to mismatched vertical compare "${siblingCompare.slug}" (${siblingCompare.vertical}).`,
      );
    }

    const siblingBlog = blogMap.get(t.clusterLinks.blogSlug);
    if (!siblingBlog) {
      errors.push(`Tool "${t.slug}" links to missing blogSlug "${t.clusterLinks.blogSlug}".`);
    } else if (siblingBlog.vertical !== t.vertical) {
      errors.push(
        `Tool "${t.slug}" (${t.vertical}) cross-links to mismatched vertical blog "${siblingBlog.slug}" (${siblingBlog.vertical}).`,
      );
    }

    validateOptionalClusterLinks(`Tool "${t.slug}"`, t.vertical, t.clusterLinks);

    if (!t.heroImageUrl.endsWith('.webp') || !IMAGE_DIMENSIONS[t.heroImageUrl]) {
      errors.push(
        `Tool "${t.slug}" heroImageUrl "${t.heroImageUrl}" must be a verified .webp present in IMAGE_DIMENSIONS.`,
      );
    }
    if (!t.heroPhotoCredit) {
      errors.push(`Tool "${t.slug}" must set heroPhotoCredit.`);
    }
    if (t.productOptions.length < 3) {
      errors.push(`Tool "${t.slug}" must define at least 3 verified productOptions.`);
    }
    for (const opt of t.productOptions) {
      validateOutboundUrl(`Tool "${t.slug}" option "${opt.id}"`, opt.ctaUrl, errors);
      if (opt.couponCode) {
        if (BANNED_COUPON_CODES.has(opt.couponCode.toUpperCase())) {
          errors.push(`Tool "${t.slug}" option "${opt.id}" has banned coupon "${opt.couponCode}".`);
        }
        if (opt.couponVerified !== true) {
          errors.push(`Tool "${t.slug}" option "${opt.id}" sets couponCode without couponVerified: true.`);
        }
      }
    }
    if (t.faqs.length < 4) {
      errors.push(`Tool "${t.slug}" must include at least 4 FAQs.`);
    }
    if (t.studyFinding) {
      const numericPmid = t.studyFinding.pmid.replace(/^PMID:\s*/i, '').trim();
      if (
        !t.studyFinding.pubmedUrl.startsWith('https://pubmed.ncbi.nlm.nih.gov/') ||
        !t.studyFinding.pubmedUrl.includes(numericPmid)
      ) {
        errors.push(`Tool "${t.slug}" studyFinding PubMed URL/PMID mismatch.`);
      }
    }

    const toolProseBlob = JSON.stringify([
      t.title,
      t.sapo,
      t.introDropCapParagraph,
      t.keyTakeaways,
      t.medicalDisclaimer,
      t.sections,
      t.faqs,
    ]);
    const dsheaHit = toolProseBlob.match(BANNED_DSHEA_RE);
    if (dsheaHit) {
      errors.push(`Tool "${t.slug}" contains DSHEA-restricted term "${dsheaHit[0]}".`);
    }

    const toolWords = countWordsDeep([
      t.title,
      t.sapo,
      t.heroCaption,
      t.introDropCapParagraph,
      t.keyTakeaways,
      t.medicalDisclaimer,
      t.compatibilityGate,
      t.sections,
      t.studyFinding,
      t.faqs,
    ]);
    if (toolWords < 600) {
      errors.push(`Tool "${t.slug}" word count is too thin (${toolWords} words; expected >= 600).`);
    }
    validateReadTimeBudget(`Tool "${t.slug}"`, toolWords, t.readTimeMinutes, errors);
  }

  for (const d of dispatches) {
    validateSeoFields(`Dispatch "${d.slug}"`, d.seoTitle, d.seoDescription, errors);
  }

  return { valid: errors.length === 0, errors };
}
