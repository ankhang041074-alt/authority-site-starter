import type { Metadata } from 'next';
import Link from 'next/link';
import {
  authors,
  getAllBlogs,
  getAllComparisons,
  getAllGuides,
  getAllReviews,
  getAllTools,
  getAllUnifiedCards,
  getArticlesByAuthor,
  getPillarBySlug,
  getReviewByProductId,
  siteConfig,
  toUnifiedCardFromBlog,
  toUnifiedCardFromCompare,
  toUnifiedCardFromGuide,
  toUnifiedCardFromReview,
} from '@/data';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
  calculateProductUnitCost,
} from '@/data/affiliate-links.helper';
import { PARTNER_LEDGER } from '@/data/partners.registry';
import { resolvePartnerEntry } from '@/lib/attribution';
import {
  deriveHeroTabLabel,
  resolveGuideShowcasePartner,
} from '@/lib/hero-rotator';
import { fetchAllActiveStorefrontDeals } from '@/lib/live-deals';
import { buildPageMetadata } from '@/lib/metadata';
import { formatProductDisplayName } from '@/lib/product-name';
import {
  buildHomeCollectionJsonLd,
  buildOrganizationJsonLd,
  safeJsonLdStringify,
} from '@/lib/schema';
import type {
  BlogArticle,
  CategorySkin,
  CompareArticle,
  GuideArticle,
  GuideProductItem,
} from '@/types/editorial';
import { formatEditorialDate } from '@/components/article/ArticleSharedBlocks';
import {
  HomeHeroRotator,
  type HeroSpotlightSlide,
} from '@/components/home/HomeHeroRotator';
import {
  HomeWinnerShowroom,
  type HomeWinnerCardItem,
  type HomeWinnerDepartment,
} from '@/components/home/HomeWinnerShowroom';
import { HomeQuickSearchBar } from '@/components/layout/HomeQuickSearchBar';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';

export const revalidate = 900;

export const metadata: Metadata = buildPageMetadata({
  title: siteConfig.seoTitle,
  description: siteConfig.seoDescription,
  path: '/',
});

const VERIFICATION_GATES = [
  {
    gate: 'GATE 01',
    title: 'Lab COA, Fitment & Telemetry',
    detail:
      'Every audit begins with verifiable documentation: ISO/IEC 17025 heavy-metal COAs, OEM CarPlay/iDrive compatibility gates, M10 GNSS avionics & FDA OTC monographs.',
  },
  {
    gate: 'GATE 02',
    title: 'PubMed Primary Literature',
    detail:
      'Biological and clinical claims are cross-checked against direct NCBI PubMed PMIDs, separating human RCT evidence from preclinical marketing.',
  },
  {
    gate: 'GATE 03',
    title: 'Normalized $/Dose & Ownership Math',
    detail:
      'Single-unit and multi-pack cart totals are normalized into apples-to-apples cost per serving, per 2 ml UV dose, verified reader-code checkout net, or multi-year RTF ownership.',
  },
  {
    gate: 'GATE 04',
    title: 'Strict Editorial Firewall',
    detail:
      'Audit Desks lock 1–10 scores and rankings strictly before merchant links are attached. Brands cannot purchase placement, scores, or copy approval.',
  },
] as const;

const METHODOLOGY_FAQS = [
  {
    question: `How does ${siteConfig.name} choose and rank #1 products across categories?`,
    answer:
      'Every buying guide runs through a transparent 4-Gate protocol: published ISO/IEC 17025 heavy-metal COAs or hardware compatibility verification, a weighted 1–10 specification rubric, candid "Buy It If / Skip It If" trade-offs, and normalized cost-per-dose or direct-checkout ownership math. Products win #1 purely on documented spec and unit value.',
  },
  {
    question: `Who writes and verifies ${siteConfig.name}’s buying guides?`,
    answer:
      'Guides are authored and cross-checked by four specialized institutional desks—Formulation & COA Audit Desk, Dermal & Photobiology Desk, Hardware Specification Desk, and Unit Economics & Evidence Desk—rather than anonymous generalists. Clinical claims link directly to peer-reviewed NCBI PubMed PMIDs and hardware schematics.',
  },
  {
    question: 'How do live direct-store markdowns and verified reader codes work?',
    answer:
      'Our live storefront tracker checks active direct-brand product payloads every 15 minutes and automatically hides any markdown the moment a sale ends. Reader promo codes are cart-tested before publication—we never scrape or publish unverified coupon codes.',
  },
  {
    question: `Does ${siteConfig.name} accept paid placements or sponsored rankings?`,
    answer:
      'No—0% of ranking slots are for sale. Audit Desks finalize scores, rankings, and caveats before retail links are attached under FTC 16 CFR Part 255 guidelines. Unpartnered category winners link cleanly to canonical brand stores with zero affiliate tags.',
  },
] as const;

const ACTIVE_PARTNER_DOMAINS = Object.values(PARTNER_LEDGER)
  .filter((entry) => entry.active && Boolean(entry.affiliateId))
  .map((entry) => entry.domain.toLowerCase());

const SHOWCASE_PARTNER_DOMAINS = Object.values(PARTNER_LEDGER)
  .filter((entry) => entry.status === 'active' || entry.status === 'pre-audited')
  .map((entry) => entry.domain.toLowerCase());

function isUrlCommissionActive(url?: string): boolean {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
    const partner = resolvePartnerEntry(hostname);
    if (!partner.active || !partner.affiliateId) return false;
    return ACTIVE_PARTNER_DOMAINS.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );
  } catch {
    return false;
  }
}

function getUrlShowcasePartnerRank(url?: string): number {
  if (!url) return -1;
  try {
    const hostname = new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
    return SHOWCASE_PARTNER_DOMAINS.findIndex(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );
  } catch {
    return -1;
  }
}

function getGuidePartnerPriority(guide: GuideArticle): number {
  const topProduct =
    guide.products.find((p) => p.id === guide.editorsPickSpotlight.productId) ??
    guide.products[0];
  let bestPrimary = -1;
  for (const cta of topProduct?.ctas ?? []) {
    bestPrimary = Math.max(bestPrimary, getUrlShowcasePartnerRank(cta.url));
  }
  if (bestPrimary >= 0) {
    return 100 + bestPrimary * 10;
  }
  let bestSecondary = -1;
  for (const product of guide.products) {
    for (const cta of product.ctas) {
      bestSecondary = Math.max(bestSecondary, getUrlShowcasePartnerRank(cta.url));
    }
  }
  return bestSecondary >= 0 ? 10 + bestSecondary : 0;
}

function resolveGuideSkin(guide: GuideArticle): CategorySkin {
  return guide.categorySkin ?? (guide.vertical === 'gear' ? 'hobby-tech' : 'wellness');
}

function resolveWinnerDepartment(guide: GuideArticle): HomeWinnerDepartment {
  const skin = resolveGuideSkin(guide);
  if (
    skin === 'auto-tech' ||
    skin === 'hobby-tech' ||
    skin === 'outdoor-field' ||
    skin === 'smart-home'
  ) {
    return 'hardware-tech';
  }
  if (guide.pillar === 'beauty' || guide.pillar === 'recovery') {
    return 'dermal-recovery';
  }
  return 'nutrition-sleep';
}

function deriveWinnerAwardTag(guide: GuideArticle, product: GuideProductItem): string {
  const kickerParts = guide.editorsPickSpotlight.kicker
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);
  const candidate = kickerParts.length >= 2 ? kickerParts[1] : product.bestForBadge.split('·')[0].trim();
  if (candidate.length <= 28) return candidate;
  return `${candidate.slice(0, 26).trim()}…`;
}

function deriveWinnerMetric(product: GuideProductItem): string | undefined {
  const unitCost = calculateProductUnitCost(product).formattedUnitCost;
  if (unitCost) return unitCost;
  if (product.quickTelemetryTiles && product.quickTelemetryTiles.length > 0) {
    return product.quickTelemetryTiles
      .slice(0, 2)
      .map((tile) => tile.value)
      .join(' · ');
  }
  return product.durableOwnershipNote;
}

function getComparePartnerPriority(
  compare: CompareArticle,
  guidePriorityBySlug: Map<string, number>,
): number {
  const directRank = Math.max(
    getUrlShowcasePartnerRank(compare.contenderA.ctaUrl),
    getUrlShowcasePartnerRank(compare.contenderB.ctaUrl),
  );
  if (directRank >= 0) return 100 + directRank * 10;
  return guidePriorityBySlug.get(compare.clusterLinks.guideSlug) ?? 0;
}

function getBlogPartnerPriority(
  blog: BlogArticle,
  guidePriorityBySlug: Map<string, number>,
): number {
  return guidePriorityBySlug.get(blog.clusterLinks.guideSlug) ?? 0;
}

function buildHeroSpotlightDeck(orderedGuides: GuideArticle[]): HeroSpotlightSlide[] {
  // Showcase up to 6 distinct active/pre-audited GoAffPro partner brands first (labels resolved from PARTNER_LEDGER)
  const picked: GuideArticle[] = [];
  const used = new Set<string>();
  const usedPartnerDomains = new Set<string>();

  for (const g of orderedGuides) {
    if (picked.length >= 6) break;
    if (getGuidePartnerPriority(g) >= 100 && !used.has(g.slug)) {
      const partnerDomain = resolveGuideShowcasePartner(g)?.domain.toLowerCase();
      if (partnerDomain && usedPartnerDomains.has(partnerDomain)) continue;
      picked.push(g);
      used.add(g.slug);
      if (partnerDomain) usedPartnerDomains.add(partnerDomain);
    }
  }
  for (const g of orderedGuides) {
    if (picked.length >= 6) break;
    if (!used.has(g.slug)) {
      picked.push(g);
      used.add(g.slug);
    }
  }

  return picked.slice(0, 6).map((guide) => {
    const card = toUnifiedCardFromGuide(guide);
    const topProduct =
      guide.products.find((p) => p.id === guide.editorsPickSpotlight.productId) ??
      guide.products[0];
    const skin = resolveGuideSkin(guide);
    const badgePrefix =
      skin === 'auto-tech'
        ? 'AUTO-TECH'
        : skin === 'hobby-tech'
          ? 'GPS ROTORCRAFT'
          : skin === 'smart-home'
            ? 'SMART HOME'
            : skin === 'outdoor-field'
              ? 'FIELD GEAR'
              : card.pillarName.toUpperCase();

    return {
      slug: guide.slug,
      href: card.href,
      tabLabel: deriveHeroTabLabel(guide, topProduct),
      departmentBadge: `${badgePrefix} · ${guide.products.length} SKUS`,
      eyebrow: `FEATURED AUDIT · ${card.pillarName.toUpperCase()}`,
      title: card.title,
      sapo: card.sapo,
      authorName: card.authorName,
      readTimeMinutes: card.readTimeMinutes,
      imageUrl: card.imageUrl,
      imageFit: card.imageFit,
      imagePosition: card.imagePosition,
      artworkPreset: card.artworkPreset,
      winnerLabel: topProduct
        ? formatProductDisplayName(topProduct.brand, topProduct.name)
        : undefined,
      verifiedCouponCode:
        topProduct?.couponVerified && topProduct.couponCode
          ? topProduct.couponCode
          : undefined,
    };
  });
}

export default async function HomePage() {
  const allGuides = getAllGuides();
  const allReviews = getAllReviews();
  const allTools = getAllTools();
  const allComparisons = getAllComparisons();
  const allBlogs = getAllBlogs();
  const unifiedFeed = getAllUnifiedCards();
  const liveDeals = await fetchAllActiveStorefrontDeals();

  const totalAuditedProducts = allGuides.reduce((sum, g) => sum + g.products.length, 0);

  // Dynamically rank guides so newest active-partner clusters rise automatically without hardcoded slugs
  const guidePriorityBySlug = new Map<string, number>(
    allGuides.map((g) => [g.slug, getGuidePartnerPriority(g)]),
  );
  const orderedGuides = [...allGuides].sort((a, b) => {
    const pDiff =
      (guidePriorityBySlug.get(b.slug) ?? 0) - (guidePriorityBySlug.get(a.slug) ?? 0);
    if (pDiff !== 0) return pDiff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  // Hero Multi-Department Rotating Deck (4 diverse departments) & Desk Lead
  const heroSlides = buildHeroSpotlightDeck(orderedGuides);
  const heroFeature = orderedGuides[0];
  const heroCard = toUnifiedCardFromGuide(heroFeature);

  const deskLeadGuide = orderedGuides[1] ?? orderedGuides[0];
  const deskLead = toUnifiedCardFromGuide(deskLeadGuide);

  // #1 Ranked Winners across EVERY published guide (auto-scales from 8 to 100+ guides)
  const winnerItems: HomeWinnerCardItem[] = orderedGuides.flatMap((guide) => {
    const topProduct =
      guide.products.find((p) => p.id === guide.editorsPickSpotlight.productId) ??
      guide.products[0];
    if (!topProduct) return [];
    const primaryCta = topProduct.ctas.find((c) => c.primary) ?? topProduct.ctas[0];
    const isCommissionActive = isUrlCommissionActive(primaryCta?.url);
    const isShowcasePartner = getUrlShowcasePartnerRank(primaryCta?.url) >= 0;
    const standaloneReview = getReviewByProductId(topProduct.id);
    const pillar = getPillarBySlug(guide.pillar);
    return [
      {
        id: topProduct.id,
        guideSlug: guide.slug,
        guideTitle: guide.title,
        guideHref: `/guides/${guide.slug}`,
        auditHref: `/guides/${guide.slug}#product-${topProduct.id}`,
        reviewHref: standaloneReview ? `/reviews/${standaloneReview.slug}` : undefined,
        pillarName: pillar?.name ?? guide.pillar,
        department: resolveWinnerDepartment(guide),
        skin: resolveGuideSkin(guide),
        isShowcasePartner,
        awardTag: deriveWinnerAwardTag(guide, topProduct),
        scoreLabel:
          typeof topProduct.overallScore === 'number'
            ? `${topProduct.overallScore.toFixed(1)}/10`
            : 'AUDITED',
        brand: topProduct.brand,
        productName: topProduct.name,
        priceLabel: topProduct.priceDisplay ?? `$${topProduct.price.toFixed(2)}`,
        unitOrSpecMetric: deriveWinnerMetric(topProduct),
        verifiedCouponCode:
          topProduct.couponVerified && topProduct.couponCode
            ? topProduct.couponCode
            : undefined,
        imageUrl: topProduct.imageUrl,
        artworkPreset: topProduct.artworkPreset ?? guide.heroArtworkPreset,
        primaryCta:
          isCommissionActive && primaryCta
            ? {
                url: primaryCta.url,
                refParam: primaryCta.refParam,
                affiliateId: primaryCta.affiliateId,
              }
            : undefined,
      },
    ];
  });

  // Dynamic Desk #01-#04: next distinct guides + top partner comparison
  const remainingGuides = orderedGuides.filter(
    (g) => g.slug !== heroFeature.slug && g.slug !== deskLeadGuide.slug,
  );
  const orderedComparisons = [...allComparisons].sort((a, b) => {
    const pDiff =
      getComparePartnerPriority(b, guidePriorityBySlug) -
      getComparePartnerPriority(a, guidePriorityBySlug);
    if (pDiff !== 0) return pDiff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
  const orderedBlogs = [...allBlogs].sort((a, b) => {
    const pDiff =
      getBlogPartnerPriority(b, guidePriorityBySlug) -
      getBlogPartnerPriority(a, guidePriorityBySlug);
    if (pDiff !== 0) return pDiff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  const deskNumbered = [
    ...remainingGuides.slice(0, 3).map(toUnifiedCardFromGuide),
    ...(orderedComparisons[0] ? [toUnifiedCardFromCompare(orderedComparisons[0])] : []),
  ].slice(0, 4);
  if (deskNumbered.length < 4) {
    const usedHrefs = new Set([
      heroCard.href,
      deskLead.href,
      ...deskNumbered.map((c) => c.href),
    ]);
    for (const card of unifiedFeed) {
      if (!usedHrefs.has(card.href)) {
        deskNumbered.push(card);
        usedHrefs.add(card.href);
      }
      if (deskNumbered.length === 4) break;
    }
  }

  // Strictly 3 cross-pillar Spotlight Benchmark cards on 1 desktop row (.home-grid-card uniform height)
  const deskUsedGuideSlugs = new Set([
    heroFeature.slug,
    deskLeadGuide.slug,
    ...deskNumbered.filter((c) => c.kind === 'guide').map((c) => c.slug),
  ]);
  const spotlightPool = [
    ...remainingGuides.filter((g) => !deskUsedGuideSlugs.has(g.slug)),
    ...remainingGuides.filter((g) => deskUsedGuideSlugs.has(g.slug)),
  ];
  const benchmarkGuides: GuideArticle[] = [];
  const seenPillars = new Set<string>();
  for (const g of spotlightPool) {
    if (!seenPillars.has(g.pillar)) {
      benchmarkGuides.push(g);
      seenPillars.add(g.pillar);
    }
    if (benchmarkGuides.length === 3) break;
  }
  for (const g of spotlightPool) {
    if (benchmarkGuides.length === 3) break;
    if (!benchmarkGuides.some((x) => x.slug === g.slug)) {
      benchmarkGuides.push(g);
    }
  }
  const benchmarkTrio = benchmarkGuides.slice(0, 3).map(toUnifiedCardFromGuide);

  const compareCards = orderedComparisons.slice(0, 4).map(toUnifiedCardFromCompare);
  const blogCards = orderedBlogs.slice(0, 4).map(toUnifiedCardFromBlog);
  const standaloneReviewCards = allReviews.map((r) => ({
    review: r,
    card: toUnifiedCardFromReview(r),
  }));

  // Live Deals scalability split: Top 3 showcase <article> row (0px CTA spread) + overflow <details>
  const primaryLiveDeals = liveDeals.slice(0, 3);
  const overflowLiveDeals = liveDeals.slice(3);

  const orgJsonLd = buildOrganizationJsonLd();
  const collectionJsonLd = buildHomeCollectionJsonLd(
    orderedGuides.map((g) => ({ title: g.title, path: `/guides/${g.slug}` })),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(collectionJsonLd) }}
      />

      {/* BLOCK 0: MULTI-DEPARTMENT QUICK-JUMP BAR (Wirecutter × RTINGS Taxonomy Strip) */}
      <nav
        data-testid="home-department-bar"
        aria-label="Department quick jump"
        className="border-b border-[var(--color-border)] bg-[var(--bg-surface)]"
      >
        <div className="frame-outer">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-2.5">
            <span className="font-mono-meta hidden shrink-0 items-center gap-1.5 pr-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)] md:inline-flex">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--color-amber)]"
              />
              Departments:
            </span>
            <a
              href="#winners-showroom"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-ink)] bg-[var(--color-ink)] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-white transition-colors hover:border-[var(--color-amber)] hover:bg-[var(--color-amber)]"
            >
              {`#1 Ranked Picks (${allGuides.length})`}
            </a>
            <Link
              href="/reviews"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-amber)] hover:text-[var(--color-amber)]"
            >
              {`Single-SKU Reviews (${allReviews.length})`}
            </Link>
            <a
              href="#buyer-tools"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-amber)] hover:text-[var(--color-amber)]"
            >
              {`Buyer Calculators (${allTools.length})`}
            </a>
            {liveDeals.length > 0 ? (
              <a
                href="#live-deals"
                className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-amber)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-[var(--color-amber)] transition-colors hover:bg-[var(--color-amber)] hover:text-white"
              >
                {`Live Deals (${liveDeals.length})`}
              </a>
            ) : null}
            <Link
              href="/topics/performance"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
            >
              Auto-Tech, RC &amp; Hydration
            </Link>
            <Link
              href="/topics/sleep"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
            >
              Sleep &amp; Chelates
            </Link>
            <Link
              href="/topics/beauty"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
            >
              Sun &amp; Dermal
            </Link>
            <Link
              href="/topics/recovery"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
            >
              Infrared &amp; Recovery
            </Link>
            <a
              href="#department-directory"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)] transition-colors hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
            >
              A–Z Guide Index ↓
            </a>
            <a
              href="#who-audits"
              className="font-mono-meta shrink-0 whitespace-nowrap rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)] transition-colors hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
            >
              4 Audit Desks ↓
            </a>
          </div>
        </div>
      </nav>

      {/* BLOCK 1: SPLIT INSTITUTIONAL HERO (lg:items-stretch locks left & right bottom edges <=2px) */}
      <section className="border-b border-[var(--color-border)] py-10 sm:py-14">
        <div className="frame-outer">
          <div className="grid gap-10 lg:grid-cols-[1.32fr_1fr] lg:items-stretch lg:gap-12">
            {/* Left 1.32fr */}
            <div
              data-testid="home-hero-left"
              className="flex h-full min-w-0 flex-col justify-between lg:pr-4"
            >
              <div>
                <p className="eyebrow mb-3.5">{siteConfig.heroEyebrow}</p>
                <h1 className="font-heading text-[36px] font-medium leading-[1.05] tracking-[-0.018em] text-[var(--color-ink)] sm:text-[52px] lg:text-[58px]">
                  {siteConfig.heroHeadlineMain}{' '}
                  <span className="hero-headline-accent italic text-[var(--color-ink)]">
                    {siteConfig.heroHeadlineItalic}
                  </span>
                </h1>
                <p className="mt-5 max-w-[600px] text-[16.5px] leading-[1.58] text-[var(--color-hero-sub)] sm:text-[17px]">
                  {siteConfig.heroSubcopy}
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-3.5">
                  <a
                    href="#winners-showroom"
                    className="btn-editorial-amber btn-buy-cta w-full sm:w-auto"
                  >
                    Browse #1 Ranked Picks ↓
                  </a>
                  <a
                    href="#who-audits"
                    className="btn-editorial-secondary w-full sm:w-auto"
                  >
                    Meet Our 4 Audit Desks ↓
                  </a>
                </div>

                <HomeQuickSearchBar
                  totalProducts={totalAuditedProducts}
                  totalGuides={allGuides.length}
                />
              </div>

              {/* 4-Cell Live Data-Backed Publication Telemetry Ledger */}
              <div className="editorial-section-rule mt-8 grid grid-cols-2 gap-4 border-t border-[var(--color-border)] pt-5 sm:mt-10 sm:grid-cols-4 sm:gap-3">
                <div className="min-w-0">
                  <p className="font-heading text-[22px] font-bold leading-none text-[var(--color-ink)] sm:text-[26px]">
                    {`${totalAuditedProducts} SKUs`}
                  </p>
                  <p className="font-mono-meta mt-1.5 text-[9.5px] uppercase tracking-[0.06em] text-[var(--color-muted)]">
                    Spec &amp; COA Audited
                  </p>
                </div>
                <div className="min-w-0 border-l border-[var(--color-border)] pl-3">
                  <p className="font-heading text-[22px] font-bold leading-none text-[var(--color-ink)] sm:text-[26px]">
                    {`${allGuides.length} Guides`}
                  </p>
                  <p className="font-mono-meta mt-1.5 text-[9.5px] uppercase tracking-[0.06em] text-[var(--color-muted)]">
                    {`+ ${allComparisons.length} Head-to-Head`}
                  </p>
                </div>
                <div className="min-w-0 sm:border-l sm:border-[var(--color-border)] sm:pl-3">
                  <p className="font-heading text-[22px] font-bold leading-none text-[var(--color-amber)] sm:text-[26px]">
                    {`${authors.length} Desks`}
                  </p>
                  <p className="font-mono-meta mt-1.5 text-[9.5px] uppercase tracking-[0.06em] text-[var(--color-muted)]">
                    COA, Fitment &amp; PubMed
                  </p>
                </div>
                <div className="min-w-0 border-l border-[var(--color-border)] pl-3">
                  <p className="font-heading text-[22px] font-bold leading-none text-[var(--color-ink)] sm:text-[26px]">
                    0%
                  </p>
                  <p className="font-mono-meta mt-1.5 text-[9.5px] uppercase tracking-[0.06em] text-[var(--color-muted)]">
                    Paid Ranking Slots
                  </p>
                </div>
              </div>
            </div>

            {/* Right 1fr: Multi-Department Auto-Rotating Cover Deck stretched flush to left bottom */}
            <HomeHeroRotator slides={heroSlides} />
          </div>
        </div>
      </section>

      {/* BLOCK 2: LIVE AUTO-EXPIRING STOREFRONT PRICE TRACKER (Top-3 Aligned Showcase + Overflow Drawer) */}
      {primaryLiveDeals.length > 0 ? (
        <section
          id="live-deals"
          data-testid="home-live-deals-strip"
          aria-labelledby="home-live-deals-heading"
          className="border-b border-[var(--color-border)] bg-[var(--bg-surface)] py-10 sm:py-12"
        >
          <div className="frame-outer">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
              <div>
                <p className="eyebrow inline-flex items-center gap-2 !text-[var(--color-amber)]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[var(--color-amber)]"
                  />
                  <span>LIVE PRICE TRACKER · VERIFIED EVERY 15 MIN</span>
                </p>
                <h2
                  id="home-live-deals-heading"
                  className="font-heading mt-1 text-[26px] font-bold leading-tight text-[var(--color-ink)] sm:text-[31px]"
                >
                  Live Verified Direct-Store Markdowns
                </h2>
              </div>
              <p className="font-mono-meta text-[10.5px] uppercase tracking-[0.07em] text-[var(--color-muted)]">
                Auto-hides when sale ends · Verified partner codes only
              </p>
            </div>

            <div
              className={`grid gap-5 md:grid-cols-2 ${
                primaryLiveDeals.length >= 3 ? 'xl:grid-cols-3' : ''
              }`}
            >
              {primaryLiveDeals.map((deal) => {
                const isMultiPackBetter = deal.maxDiscountPct > deal.singleDiscountPct;
                const badgeText = isMultiPackBetter
                  ? `UP TO ${deal.maxDiscountPct}% OFF MULTI-PACKS`
                  : `${deal.singleDiscountPct}% OFF DIRECT STORE`;
                const displayTitle = formatProductDisplayName(
                  deal.brandName,
                  deal.productTitle,
                  ' — ',
                );

                return (
                  <article
                    key={deal.merchantKey}
                    className="editorial-card flex h-full flex-col justify-between gap-3.5 bg-[var(--bg-canvas)] p-4 sm:p-5"
                  >
                    <div className="flex items-start gap-4">
                      <Link
                        href={deal.guideHref}
                        className="w-24 shrink-0 sm:w-28"
                        aria-label={`Read audit for ${displayTitle}`}
                      >
                        <EditorialArtwork
                          preset="botanical-jar"
                          imageUrl={deal.imageUrl}
                          variant="specimen"
                          compact={true}
                          alt={displayTitle}
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono-meta inline-block rounded-[3px] bg-[var(--color-amber)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.07em] text-white">
                            {badgeText}
                          </span>
                          {deal.readerCouponLabel ? (
                            <span className="coupon-badge font-mono-meta inline-block bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.05em] text-[var(--color-ink)]">
                              {`+ ${deal.readerCouponLabel}`}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="font-heading mt-1.5 line-clamp-2 text-[18.5px] font-semibold leading-snug text-[var(--color-ink)]">
                          {displayTitle}
                        </h3>
                        <p className="font-mono-meta mt-1 text-[12px] text-[var(--color-hero-sub)]">
                          <strong className="font-bold text-[var(--color-ink)]">
                            {deal.singlePriceFormatted}
                          </strong>{' '}
                          <span className="line-through text-[var(--color-muted)]">
                            {deal.singleCompareAtFormatted}
                          </span>
                          {isMultiPackBetter
                            ? ` · ${deal.maxVariantTitle}: ${deal.maxPriceFormatted}`
                            : null}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
                      <a
                        href={deal.productUrl}
                        target="_blank"
                        rel={AFFILIATE_REL}
                        referrerPolicy={AFFILIATE_REFERRER_POLICY}
                        data-ref-param={deal.refParam}
                        data-ref-id={deal.affiliateId}
                        className="btn-editorial-amber btn-buy-cta !px-3.5 !py-1.5 !text-[12px]"
                      >
                        Check Live Deal →
                      </a>
                      <Link
                        href={deal.guideHref}
                        className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--color-ink)] underline decoration-[var(--color-border)] underline-offset-4 hover:text-[var(--color-amber)]"
                      >
                        Read Audit →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Auto-Scaling Overflow Drawer for 4th–50th Active Partner Deals (uses <div> rows so top-3 <article> row stays locked) */}
            {overflowLiveDeals.length > 0 ? (
              <details className="editorial-card mt-5 bg-[var(--bg-canvas)] px-4 py-3 sm:px-5">
                <summary className="font-mono-meta cursor-pointer text-[11.5px] font-bold uppercase tracking-[0.09em] text-[var(--color-ink)] hover:text-[var(--color-amber)]">
                  {`View ${overflowLiveDeals.length} More Live Verified Partner Markdowns ↓`}
                </summary>
                <div className="mt-3 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                  {overflowLiveDeals.map((deal) => {
                    const rowTitle = formatProductDisplayName(
                      deal.brandName,
                      deal.productTitle,
                      ' — ',
                    );
                    return (
                      <div
                        key={deal.merchantKey}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-mono-meta mr-2 rounded-[3px] bg-[var(--color-amber)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                            {`${deal.maxDiscountPct}% OFF`}
                          </span>
                          <span className="font-heading text-[16px] font-semibold text-[var(--color-ink)]">
                            {rowTitle}
                          </span>
                          <span className="font-mono-meta ml-2 text-[11.5px] text-[var(--color-muted)]">
                            {`${deal.singlePriceFormatted} (was ${deal.singleCompareAtFormatted})`}
                            {deal.readerCouponLabel ? ` · ${deal.readerCouponLabel}` : ''}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <Link
                            href={deal.guideHref}
                            className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                          >
                            Audit →
                          </Link>
                          <a
                            href={deal.productUrl}
                            target="_blank"
                            rel={AFFILIATE_REL}
                            referrerPolicy={AFFILIATE_REFERRER_POLICY}
                            data-ref-param={deal.refParam}
                            data-ref-id={deal.affiliateId}
                            className="btn-table-buy"
                          >
                            Check Deal
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </details>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* BLOCK 3: INTERACTIVE MULTI-DEPARTMENT #1 RANKED WINNERS SHOWROOM (Auto-Derived From Every Guide) */}
      <section
        id="winners-showroom"
        data-testid="home-top-winners-grid"
        aria-labelledby="home-winners-heading"
        className="border-b border-[var(--color-border)] py-12 sm:py-14"
      >
        <div className="frame-outer">
          <div className="editorial-section-rule mb-7 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-4">
            <div>
              <p className="eyebrow">
                EDITOR&apos;S CHOICE · EVERY CATEGORY&apos;S #1 AUDITED WINNER
              </p>
              <h2
                id="home-winners-heading"
                className="font-heading mt-1 text-[28px] font-bold text-[var(--color-ink)] sm:text-[34px]"
              >
                Our #1 Ranked Products by Department
              </h2>
            </div>
            <Link
              href="/guides"
              className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
            >
              {`All ${allGuides.length} Buying Guides →`}
            </Link>
          </div>

          <HomeWinnerShowroom
            items={winnerItems}
            totalGuidesCount={allGuides.length}
          />
        </div>
      </section>

      {/* BLOCK 3B: STANDALONE SINGLE-PRODUCT REVIEWS (Depth-1 Links to Every /reviews/[slug] Rich-Snippet Audit) */}
      {standaloneReviewCards.length > 0 ? (
        <section
          id="standalone-reviews"
          data-testid="home-standalone-reviews"
          aria-labelledby="standalone-reviews-heading"
          className="border-b border-[var(--color-border)] bg-[var(--bg-surface)] py-12 sm:py-14"
        >
          <div className="frame-outer">
            <div className="editorial-section-rule mb-7 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-4">
              <div>
                <p className="eyebrow">
                  SINGLE-SKU DEEP DIVES · FULL WEIGHTED SCORECARDS &amp; FITMENT GATES
                </p>
                <h2
                  id="standalone-reviews-heading"
                  className="font-heading mt-1 text-[28px] font-bold text-[var(--color-ink)] sm:text-[34px]"
                >
                  Standalone Single-Product Reviews
                </h2>
              </div>
              <Link
                href="/reviews"
                className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
              >
                {`All ${allReviews.length} Single-Product Reviews →`}
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {standaloneReviewCards.map(({ review, card }) => {
                const scoreText =
                  typeof review.product.overallScore === 'number'
                    ? `${review.product.overallScore.toFixed(1)}/10`
                    : 'AUDITED';
                const rawPriceText =
                  review.product.priceDisplay ?? `$${review.product.price.toFixed(2)}`;
                const priceText =
                  rawPriceText.split('(')[0].split('·')[0].trim() ||
                  `$${review.product.price.toFixed(2)}`;
                return (
                  <article
                    key={review.slug}
                    className="home-review-card editorial-card flex h-full min-w-0 flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] transition-colors hover:border-[var(--color-ink)]"
                  >
                    <Link
                      href={`/reviews/${review.slug}`}
                      className="flex min-w-0 flex-1 flex-col p-5"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-24 shrink-0 sm:w-28">
                          <EditorialArtwork
                            preset={card.artworkPreset}
                            imageUrl={card.imageUrl}
                            variant="specimen"
                            compact={true}
                            alt={formatProductDisplayName(
                              review.product.brand,
                              review.product.name,
                            )}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="eyebrow truncate !text-[10px]">
                              {card.pillarName}
                            </span>
                            <span className="sr-only">{' — '}</span>
                            <span className="font-mono-meta shrink-0 rounded-[2px] bg-[var(--color-ink)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {scoreText}
                            </span>
                          </div>
                          <h3 className="font-heading mt-1.5 line-clamp-3 text-[17.5px] font-semibold leading-[1.24] text-[var(--color-ink)] hover:text-[var(--color-amber)]">
                            {review.seoTitle}
                          </h3>
                          <p className="font-mono-meta mt-1.5 truncate text-[11px] font-semibold text-[var(--color-amber)]">
                            {priceText}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 line-clamp-2 text-[13.5px] leading-relaxed text-[var(--color-hero-sub)]">
                        {review.sapo}
                      </p>
                    </Link>

                    <div className="font-mono-meta flex items-center justify-between gap-2 border-t border-[var(--color-border)] bg-[var(--bg-surface)] px-5 py-3 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="min-w-0 truncate">{card.authorName}</span>
                        <span aria-hidden="true" className="shrink-0">
                          ·
                        </span>
                        <span className="sr-only">{' — '}</span>
                        <span
                          data-testid="review-read-time"
                          className="shrink-0 whitespace-nowrap"
                        >
                          {`${review.readTimeMinutes}m`}
                        </span>
                      </div>
                      <span className="sr-only">{' — '}</span>
                      <Link
                        href={`/reviews/${review.slug}`}
                        className="shrink-0 whitespace-nowrap font-bold text-[var(--color-ink)] hover:text-[var(--color-amber)]"
                      >
                        Read Review →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* BLOCK 3C: INTERACTIVE BUYER CALCULATORS & FITMENT CHECKERS (Promoted above archive blocks for mobile & SEO engagement) */}
      <section
        id="buyer-tools"
        data-testid="home-buyer-tools"
        aria-labelledby="buyer-tools-heading"
        className="border-b border-[var(--color-border)] bg-[var(--bg-canvas)] py-12 sm:py-14"
      >
        <div className="frame-outer">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
            <div className="max-w-[700px]">
              <p className="eyebrow">FREE NO-SIGNUP UTILITIES · ENGINEERING-AS-MARKETING</p>
              <h2
                id="buyer-tools-heading"
                className="font-heading mt-1 text-[28px] font-bold leading-tight text-[var(--color-ink)] sm:text-[32px]"
              >
                Interactive Buyer Calculators &amp; Fitment Checkers
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
                Run the power, vehicle-protocol, RO 5-year filter, or cost-per-serving math yourself before checkout—zero accounts, zero paywalls, backed by our full specification audits.
              </p>
            </div>
            <Link
              href="/tools"
              className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
            >
              All Buyer Tools →
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {allTools.map((toolItem) => (
              <article
                key={toolItem.slug}
                className="editorial-card flex h-full min-w-0 flex-col justify-between bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--color-ink)]"
              >
                <div>
                  <p className="eyebrow mb-2 truncate !text-[10px]">
                    FREE INTERACTIVE CALCULATOR
                  </p>
                  <h3 className="font-heading text-[20px] font-semibold leading-snug text-[var(--color-ink)]">
                    <Link
                      href={`/tools/${toolItem.slug}`}
                      className="hover:text-[var(--color-amber)]"
                    >
                      {toolItem.title}
                    </Link>
                  </h3>
                  <p className="mt-2.5 line-clamp-2 text-[14px] leading-relaxed text-[var(--color-hero-sub)] sm:line-clamp-3">
                    {toolItem.sapo}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                  <span className="font-mono-meta text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                    {`${toolItem.productOptions.length} Verified SKUs`}
                  </span>
                  <span className="sr-only">{' — '}</span>
                  <Link
                    href={`/tools/${toolItem.slug}`}
                    className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-amber)] hover:text-[var(--color-ink)]"
                  >
                    Open Tool →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BLOCK 4A: THE AUDIT DESK — LATEST SPECIFICATION AUDITS */}
      <section
        aria-labelledby="the-desk-heading"
        className="border-b border-[var(--color-border)] bg-[var(--bg-surface)] py-14"
      >
        <div className="frame-outer">
          <div className="editorial-section-rule mb-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-4">
            <div>
              <p className="eyebrow">THE AUDIT DESK · LATEST SPECIFICATION RELEASES</p>
              <h2
                id="the-desk-heading"
                className="font-heading mt-1 text-[28px] font-bold text-[var(--color-ink)] sm:text-[34px]"
              >
                Featured Hardware &amp; Formula Audits
              </h2>
            </div>
            <Link
              href="/guides"
              className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
            >
              View Complete Archive →
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-stretch">
            <article className="home-desk-card product-review-card editorial-card flex h-full min-w-0 flex-col justify-between overflow-hidden bg-[var(--bg-canvas)]">
              <Link href={deskLead.href} className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="min-w-0">
                  <EditorialArtwork
                    preset={deskLead.artworkPreset}
                    imageUrl={deskLead.imageUrl}
                    imageFit={deskLead.imageFit}
                    imagePosition={deskLead.imagePosition}
                    alt={deskLead.title}
                    specimenCode={`${deskLead.pillarName.toUpperCase()} · ${deskLeadGuide.products.length} SKUS AUDITED`}
                    aspectClassName="aspect-[16/10]"
                  />
                  <div className="p-6 sm:p-8 sm:pb-5">
                    <p className="eyebrow mb-2 truncate">{deskLead.eyebrow}</p>
                    <h3 className="font-heading text-pretty text-[25px] font-semibold leading-[1.2] text-[var(--color-ink)] hover:text-[var(--color-amber)] sm:text-[29px]">
                      {deskLead.title}
                    </h3>
                    <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--color-hero-sub)] lg:line-clamp-3">
                      {deskLead.sapo}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 sm:px-8">
                  <div className="font-mono-meta flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--color-border)] pt-3.5 text-[11px] uppercase tracking-[0.09em] text-[var(--color-muted)]">
                    <span className="min-w-0 truncate">
                      {`By ${deskLead.authorName} · Updated ${formatEditorialDate(deskLead.updatedAt)} · ${deskLead.readTimeMinutes}m`}
                    </span>
                    {deskLead.photoCredit ? (
                      <>
                        <span className="sr-only">{' — '}</span>
                        <span className="shrink-0 whitespace-nowrap">
                          {`Photo: Courtesy of ${deskLead.photoCredit}`}
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
              </Link>
            </article>

            <div className="flex flex-col justify-between divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
              {deskNumbered.map((item, index) => (
                <article key={item.href} className="py-5 first:pt-4 last:pb-4">
                  <Link href={item.href} className="editorial-story-link group flex items-start gap-4">
                    <span className="font-mono-meta pt-1 text-[20px] font-bold leading-none text-[var(--color-amber)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="eyebrow mb-1 truncate !text-[10px]">{item.eyebrow}</p>
                      <h3 className="font-heading line-clamp-2 text-[19px] font-semibold leading-[1.22] text-[var(--color-ink)] group-hover:text-[var(--color-amber)]">
                        {item.title}
                      </h3>
                      <p className="font-mono-meta mt-2 truncate text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                        {`${item.authorName} · ${item.readTimeMinutes} min read`}
                      </p>
                    </div>
                    <div className="hidden w-20 shrink-0 min-[380px]:block sm:w-24">
                      <EditorialArtwork
                        preset={item.artworkPreset}
                        imageUrl={item.imageUrl}
                        variant="specimen"
                        compact={true}
                        alt={item.title}
                      />
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 4B: 3 UNIFORM 4:3 CROSS-DEPARTMENT BENCHMARK CARDS (.home-grid-card height locked on 1 row) */}
      <section
        aria-labelledby="bench-spotlight-heading"
        className="border-b border-[var(--color-border)] py-14"
      >
        <div className="frame-outer">
          <div className="editorial-section-rule mb-8 border-t border-[var(--color-border)] pt-4">
            <p className="eyebrow">CROSS-DEPARTMENT BENCHMARKS · VERIFIED SPECIFICATIONS</p>
            <h2
              id="bench-spotlight-heading"
              className="font-heading mt-1 text-[28px] font-bold text-[var(--color-ink)] sm:text-[34px]"
            >
              Cross-Department Specification Benchmarks
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {benchmarkTrio.map((card) => (
              <article
                key={card.href}
                className="home-grid-card editorial-card flex h-full min-w-0 flex-col justify-between overflow-hidden bg-[var(--bg-surface)]"
              >
                <Link href={card.href} className="flex min-w-0 flex-1 flex-col">
                  <EditorialArtwork
                    preset={card.artworkPreset}
                    imageUrl={card.imageUrl}
                    imageFit={card.imageFit}
                    imagePosition={card.imagePosition}
                    alt={card.title}
                    aspectClassName="home-grid-artwork-aspect aspect-[4/3]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col p-6">
                    <p className="eyebrow mb-2 truncate !text-[10px] !tracking-[0.06em] lg:!tracking-[0.09em]">
                      {card.eyebrow}
                    </p>
                    <div className="md:min-h-[53px]">
                      <h3 className="font-heading text-pretty text-[21.5px] font-semibold !leading-[1.22] text-[var(--color-ink)] hover:text-[var(--color-amber)] md:line-clamp-2">
                        {card.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-hero-sub)] md:line-clamp-3">
                      {card.sapo}
                    </p>
                  </div>
                </Link>
                <div className="font-mono-meta flex items-center justify-between gap-2 border-t border-[var(--color-border)] px-6 py-3 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                  <span className="min-w-0 truncate">{card.authorName}</span>
                  <span className="sr-only">{' — '}</span>
                  <span className="shrink-0">{`${card.readTimeMinutes}m`}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BLOCK 5: 4 CORE RESEARCH PILLARS + SCALABLE COMPLETE BUYING GUIDE DIRECTORY (Depth-1 Index for 8–100+ Guides) */}
      <section
        id="department-directory"
        data-testid="home-department-directory"
        aria-labelledby="department-directory-heading"
        className="border-b border-[var(--color-border)] bg-[var(--bg-surface)] py-14"
      >
        <div className="frame-outer">
          <div className="editorial-section-rule mb-7 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-4">
            <div>
              <p className="eyebrow">FOUR CORE RESEARCH PILLARS &amp; FULL INDEX</p>
              <h2
                id="department-directory-heading"
                className="font-heading mt-1 text-[28px] font-bold text-[var(--color-ink)] sm:text-[34px]"
              >
                Explore All Departments &amp; Complete Buying Guide Directory
              </h2>
            </div>
            <span className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
              {`${allGuides.length} Guides · ${allReviews.length} Reviews · ${allComparisons.length} Battles · ${allBlogs.length} Briefs`}
            </span>
          </div>

          {/* 4-Pillar Subgrid Cards (preserves <=1px .pillar-focus-rule alignment & #EFECE4 hover) */}
          <div className="pillars-grid-box editorial-card grid overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.pillars.map((pillar, idx) => {
              const pillarReportCount = getAllUnifiedCards(pillar.slug).length;
              return (
                <Link
                  key={pillar.slug}
                  href={`/topics/${pillar.slug}`}
                  className={`pillar-card p-6 ${
                    idx > 0
                      ? 'pillar-divider border-t border-[var(--color-border)] lg:border-t-0 lg:border-l'
                      : ''
                  } ${idx === 1 ? 'sm:border-t-0 sm:border-l' : ''} ${
                    idx === 3 ? 'sm:border-l' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="pillar-index font-mono-meta text-[11px] font-bold tracking-[0.12em] text-[var(--color-amber)]">
                        {`${pillar.indexNumber} · ${pillarReportCount} REPORTS`}
                      </span>
                      <span className="sr-only">{' — '}</span>
                      <span className="pillar-arrow font-mono-meta text-[13px] text-[var(--color-muted)] transition-transform">
                        →
                      </span>
                    </div>
                    <h3 className="font-heading mt-3 text-[26px] font-medium leading-tight">
                      {pillar.name}
                    </h3>
                  </div>

                  <p className="pillar-sub mt-2.5 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
                    {pillar.tagline}
                  </p>

                  <p className="pillar-focus-rule pillar-sub font-mono-meta mt-5 border-t border-[var(--color-border)] pt-3 text-[10px] uppercase tracking-[0.09em] text-[var(--color-muted)]">
                    {pillar.editorialFocus}
                  </p>
                </Link>
              );
            })}
          </div>

          {/* High-Density 4-Column Buying Guide Index (Scales to 100+ guides with 0 KB extra images & 100% Depth-1 crawl) */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.pillars.map((pillar) => {
              const pillarGuides = orderedGuides.filter((g) => g.pillar === pillar.slug);
              return (
                <div
                  key={pillar.slug}
                  className="editorial-card flex flex-col justify-between bg-[var(--bg-canvas)] p-5"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 border-b border-[var(--color-border)] pb-2.5">
                      <h3 className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.11em] text-[var(--color-ink)]">
                        {`${pillar.indexNumber} · ${pillar.name} Guides`}
                      </h3>
                      <span className="font-mono-meta text-[10px] text-[var(--color-muted)]">
                        {`${pillarGuides.length} live`}
                      </span>
                    </div>
                    <ul className="mt-3 divide-y divide-[var(--color-border)]">
                      {pillarGuides.map((guide) => {
                        const top =
                          guide.products.find(
                            (p) => p.id === guide.editorsPickSpotlight.productId,
                          ) ?? guide.products[0];
                        return (
                          <li key={guide.slug} className="py-2.5 first:pt-0.5 last:pb-0.5">
                            <Link
                              href={`/guides/${guide.slug}`}
                              className="group block"
                            >
                              <p className="font-heading text-[16px] font-semibold leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-amber)]">
                                {guide.title}
                              </p>
                              <p className="font-mono-meta mt-1 truncate text-[10px] uppercase tracking-[0.05em] text-[var(--color-muted)]">
                                {`#1: ${top ? formatProductDisplayName(top.brand, top.name) : ''} · ${guide.products.length} SKUs`}
                              </p>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-4 border-t border-[var(--color-border)] pt-2.5">
                    <Link
                      href={`/topics/${pillar.slug}`}
                      className="font-mono-meta text-[10.5px] font-bold uppercase tracking-[0.09em] text-[var(--color-amber)] hover:text-[var(--color-ink)]"
                    >
                      {`Full ${pillar.name} Hub →`}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BLOCK 6: DUAL-COLUMN HEAD-TO-HEAD COMPARISONS & EVIDENCE / ENGINEERING BRIEFS */}
      <section
        aria-label="Comparisons and Evidence Explainers"
        className="border-b border-[var(--color-border)] py-14 sm:py-16"
      >
        <div className="frame-outer">
          <div className="grid gap-10 lg:grid-cols-[1fr_1px_1fr] lg:gap-10">
            <div>
              <div className="editorial-section-rule mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-4">
                <div>
                  <p className="eyebrow">HEAD-TO-HEAD SHOWDOWNS</p>
                  <h2 className="font-heading mt-1 text-[26px] font-bold text-[var(--color-ink)]">
                    Direct Formula &amp; Spec Battles
                  </h2>
                </div>
                <Link
                  href="/compare"
                  className="font-mono-meta shrink-0 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
                >
                  {`All ${allComparisons.length} Comparisons →`}
                </Link>
              </div>

              <div className="divide-y divide-[var(--color-border)]">
                {compareCards.map((card) => (
                  <article key={card.href} className="py-5 first:pt-1">
                    <Link href={card.href} className="editorial-story-link group flex items-start gap-4">
                      <div className="hidden w-20 shrink-0 min-[380px]:block sm:w-24">
                        <EditorialArtwork
                          preset={card.artworkPreset}
                          imageUrl={card.imageUrl}
                          variant="specimen"
                          compact={true}
                          alt={card.title}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="eyebrow mb-1 truncate !text-[10px]">{card.eyebrow}</p>
                        <h3 className="font-heading text-pretty text-[20px] font-semibold leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-amber)] lg:line-clamp-2">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)] lg:line-clamp-2">
                          {card.sapo}
                        </p>
                        <p className="font-mono-meta mt-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                          {`${card.authorName} · ${card.readTimeMinutes} min read`}
                        </p>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </div>

            <div className="hidden bg-[var(--color-border)] lg:block" aria-hidden="true" />

            <div>
              <div className="editorial-section-rule mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-4">
                <div>
                  <p className="eyebrow">EVIDENCE &amp; MECHANISMS</p>
                  <h2 className="font-heading mt-1 text-[26px] font-bold text-[var(--color-ink)]">
                    PubMed &amp; Engineering Briefs
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="font-mono-meta shrink-0 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
                >
                  {`All ${allBlogs.length} Briefs →`}
                </Link>
              </div>

              <div className="divide-y divide-[var(--color-border)]">
                {blogCards.map((card) => (
                  <article key={card.href} className="py-5 first:pt-1">
                    <Link href={card.href} className="editorial-story-link group flex items-start gap-4">
                      <div className="hidden w-20 shrink-0 min-[380px]:block sm:w-24">
                        <EditorialArtwork
                          preset={card.artworkPreset}
                          imageUrl={card.imageUrl}
                          variant="specimen"
                          compact={true}
                          alt={card.title}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="eyebrow mb-1 truncate !text-[10px]">{card.eyebrow}</p>
                        <h3 className="font-heading text-pretty text-[20px] font-semibold leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-amber)] lg:line-clamp-2">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)] lg:line-clamp-2">
                          {card.sapo}
                        </p>
                        <p className="font-mono-meta mt-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                          {`${card.authorName} · ${card.readTimeMinutes} min read`}
                        </p>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 7: INSTITUTIONAL TRUST & E-E-A-T — WHO AUDITS & VERIFIES EVERY PRODUCT */}
      <section
        id="who-audits"
        data-testid="home-who-reviews-section"
        aria-labelledby="who-audits-heading"
        className="border-b border-[var(--color-border)] bg-[var(--bg-surface)] py-14 sm:py-16"
      >
        <div className="frame-outer">
          <div className="editorial-section-rule mb-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-4">
            <div className="max-w-[740px]">
              <p className="eyebrow">
                INDEPENDENT REVIEW DESKS &amp; 4-GATE VERIFICATION PROTOCOL
              </p>
              <h2
                id="who-audits-heading"
                className="font-heading mt-1 text-[28px] font-bold leading-tight text-[var(--color-ink)] sm:text-[34px]"
              >
                {`Who Audits & Verifies Every Product at ${siteConfig.name}`}
              </h2>
              <p className="mt-2.5 text-[15.5px] leading-relaxed text-[var(--color-hero-sub)]">
                Modeled on institutional testing desks rather than anonymous opinion blogs: every
                product guide is authored and double-checked by specialized audit desks using
                public laboratory certificates, OEM fitment schematics, primary PubMed studies, and
                live direct-store cart math.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/editorial-standards"
                className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] underline decoration-[var(--color-border)] underline-offset-4 hover:text-[var(--color-amber)]"
              >
                Editorial Charter →
              </Link>
              <Link
                href="/about"
                className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              >
                About Us →
              </Link>
              <Link
                href="/media-kit"
                className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              >
                Media Kit →
              </Link>
            </div>
          </div>

          {/* Part A: 4-Gate Verification Pipeline Banner */}
          <div className="editorial-dark-card dark-band-surface bg-[var(--bg-dark)] p-5 text-white sm:p-7">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {VERIFICATION_GATES.map((step) => (
                <div key={step.gate} className="min-w-0">
                  <p className="eyebrow !text-[10px]">{step.gate}</p>
                  <p className="font-heading mt-1.5 text-[19px] font-medium leading-snug text-white">
                    {step.title}
                  </p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--color-on-dark-muted)]">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Part B: Meet the 4 Specialized Institutional Audit Desks */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {authors.map((desk) => {
              const { authored } = getArticlesByAuthor(desk.slug);
              const dispatchBadge =
                authored.length > 0
                  ? `${authored.length} PUBLISHED AUDITS`
                  : 'ALL-SITE SIGN-OFF GATE';

              return (
                <article
                  key={desk.slug}
                  className="editorial-card flex h-full min-w-0 flex-col justify-between bg-[var(--bg-canvas)] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[var(--color-ink)] bg-[var(--bg-surface)] text-[18px] font-bold text-[var(--color-ink)]">
                        {desk.initials}
                      </span>
                      <span className="sr-only">{' — '}</span>
                      <span className="font-mono-meta rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.07em] text-[var(--color-amber)]">
                        {dispatchBadge}
                      </span>
                    </div>

                    <h3 className="font-heading mt-3.5 text-[20px] font-semibold leading-snug text-[var(--color-ink)]">
                      <Link
                        href={`/author/${desk.slug}`}
                        className="hover:text-[var(--color-amber)]"
                      >
                        {desk.name}
                      </Link>
                    </h3>
                    <p className="font-mono-meta mt-1 text-[10px] leading-relaxed text-[var(--color-muted)]">
                      {desk.credentials}
                    </p>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--color-hero-sub)]">
                      {desk.shortBio}
                    </p>

                    <ul className="mt-3.5 space-y-1.5 border-t border-[var(--color-border)] pt-3 text-[12.5px] leading-snug text-[var(--color-ink)]">
                      {desk.specialties.slice(0, 2).map((spec) => (
                        <li key={spec} className="flex items-start gap-1.5">
                          <span
                            aria-hidden="true"
                            className="shrink-0 font-bold text-[var(--color-pro)]"
                          >
                            ✓
                          </span>
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                    <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.06em] text-[var(--color-pro)]">
                      ✓ Zero Brand Equity or Paid Slots
                    </p>
                    <Link
                      href={`/author/${desk.slug}`}
                      className="font-mono-meta mt-1.5 inline-block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
                    >
                      Inspect Desk &amp; Audits →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* BLOCK 8: HOMEPAGE AEO / GEO DIRECT-ANSWER CAPSULE (Semantic HTML for ChatGPT, Perplexity & Google AI Overviews) */}
      <section
        id="methodology-faq"
        data-testid="home-methodology-faq"
        aria-labelledby="methodology-faq-heading"
        className="py-14 sm:py-16"
      >
        <div className="frame-outer">
          <div className="editorial-section-rule mb-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-4">
            <div className="max-w-[720px]">
              <p className="eyebrow">READER &amp; AI CITATION BRIEF · METHODOLOGY FAQ</p>
              <h2
                id="methodology-faq-heading"
                className="font-heading mt-1 text-[28px] font-bold text-[var(--color-ink)] sm:text-[32px]"
              >
                {`How ${siteConfig.name} Tests, Ranks & Verifies Products`}
              </h2>
            </div>
            <Link
              href="/affiliate-disclosure"
              className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
            >
              Affiliate Disclosure →
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {METHODOLOGY_FAQS.map((item, idx) => (
              <details
                key={item.question}
                open={idx < 2}
                className="editorial-faq editorial-card bg-[var(--bg-surface)] px-5 py-4"
              >
                <summary className="flex items-start justify-between gap-4">
                  <h3 className="font-heading text-[18.5px] font-semibold leading-snug text-[var(--color-ink)]">
                    {item.question}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="font-mono-meta faq-plus shrink-0 text-[16px] font-bold text-[var(--color-amber)]"
                  >
                    +
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono-meta faq-minus shrink-0 text-[16px] font-bold text-[var(--color-muted)]"
                  >
                    −
                  </span>
                </summary>
                <p className="mt-3 border-t border-[var(--color-border)] pt-3 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
