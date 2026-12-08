import type { PillarDefinition } from '@/types/editorial';

const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');
const rawOrigin = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  'https://example.com'
).replace(/\/+$/, '');
const resolvedSiteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Authority Desk';
const resolvedWordmark = process.env.NEXT_PUBLIC_SITE_WORDMARK || 'AUTHORITY DESK';

export const isNoindexDeploy =
  Boolean(rawBasePath) ||
  process.env.NEXT_PUBLIC_NOINDEX === 'true' ||
  process.env.VERCEL_ENV === 'preview' ||
  process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview';

export function withBasePath(routePath: string): string {
  if (!routePath.startsWith('/')) {
    return routePath;
  }
  if (!rawBasePath || routePath.startsWith(`${rawBasePath}/`) || routePath === rawBasePath) {
    return routePath;
  }
  return `${rawBasePath}${routePath}`;
}

export function canonicalUrl(routePath: string): string {
  if (routePath.startsWith('http')) {
    return routePath;
  }
  const normalized = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const clean = normalized === '/' ? '/' : normalized.replace(/\/+$/, '');
  if (rawBasePath) {
    return `${rawOrigin}${rawBasePath}${clean === '/' ? '/' : `${clean}/`}`;
  }
  return `${rawOrigin}${clean}`;
}

export function socialImageUrl(assetPath: string): string {
  if (assetPath.startsWith('http')) {
    return assetPath;
  }
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${rawOrigin}${withBasePath(normalized)}`;
}

export const siteConfig = {
  /**
   * 1-TOUCH WHITE-LABEL SITE CONFIGURATION:
   * Replace these defaults with your own brand, domain, and pillars during Step 1 onboarding,
   * or override via NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_SITE_NAME, NEXT_PUBLIC_SITE_WORDMARK,
   * NEXT_PUBLIC_AFFILIATE_REF, and NEXT_PUBLIC_CONTACT_EMAIL.
   */
  name: resolvedSiteName,
  wordmark: resolvedWordmark,
  origin: rawOrigin,
  basePath: rawBasePath,
  domain: `${rawOrigin}${rawBasePath}`,
  isNoindex: isNoindexDeploy,
  indexNowKey: process.env.INDEXNOW_KEY || '',
  defaultAffiliateRef:
    process.env.NEXT_PUBLIC_AFFILIATE_REF ||
    process.env.NEXT_PUBLIC_DEFAULT_AFFILIATE_REF ||
    '',
  seoTitle: `${resolvedSiteName} — Independent Product Reviews & Spec Guides`,
  seoDescription:
    'Independent product reviews and buying guides comparing lab COAs, technical hardware specs, fitment rules, and real 5-year ownership costs.',
  mastheadOriginLine: 'Independent Specification & Unit-Cost Desk · Est. 2026',
  newsletterName: 'The Weekly Spec Dispatch',
  newsletterCtaLabel: 'Free Deal Alerts →',
  newsletterTagline:
    'One concise Friday brief with verified direct-store markdowns, cart-tested partner codes, and newly audited #1 category picks—zero spam.',
  newsletterHighlightPills: [
    'Verified Direct-Store Pricing',
    'Weighted 1–10 Spec Scorecards',
    'Zero Fake Coupon Codes',
  ] as string[],
  heroEyebrow: 'INDEPENDENT SPECIFICATION, COA & UNIT-ECONOMICS DESK',
  heroHeadlineMain: 'Products stripped of hype,',
  heroHeadlineItalic: 'ranked by verified spec & cost.',
  heroSubcopy: `${resolvedSiteName} audits published lab COAs, technical specifications, compatibility gates, primary research citations, and normalized unit or 5-year ownership cost.`,
  ftcDisclosureShort:
    'Affiliate Disclosure: Our audit desks evaluate published lab sheets, technical specifications, and unit economics independently. When you buy through our retail links, we may earn a referral commission at no extra cost to you. Brands never pay for ranking placement or editorial copy.',
  medicalDisclaimerDefault:
    'Informational Notice: Content on this publication is for educational specification and cost-comparison analysis only and does not constitute medical, legal, or electrical engineering advice.',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'editorial@example.com',
  partnershipsEmail:
    process.env.NEXT_PUBLIC_PARTNERSHIPS_EMAIL || 'partnerships@example.com',
  correctionsEmail:
    process.env.NEXT_PUBLIC_CORRECTIONS_EMAIL || 'corrections@example.com',
  contactEndpoint: process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || '',
  newsletterEndpoint:
    process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT ||
    (rawBasePath ? '' : '/api/newsletter'),
  newsletterArchivePath: '/dispatch',
  testingDeskAddress:
    'Digital COA & Specification Submissions · Route PDF batch certificates and catalog updates via our Editorial & Partnerships Desk below.',
  pillars: [
    {
      slug: 'sleep',
      indexNumber: '01',
      name: 'Sleep',
      tagline: 'Restorative hardware, unbuffered mineral formulas & bedroom environment specs.',
      description:
        'Elemental disclosures, thermal comfort hardware, purity screening, and primary-literature protocols evaluated without hype.',
      editorialFocus: 'Elemental label audits · Purity screening · Evidence-backed specs',
    },
    {
      slug: 'beauty',
      indexNumber: '02',
      name: 'Beauty',
      tagline: 'Photostable UV filters, barrier formulas & illuminated vanity fixtures.',
      description:
        'Topical formulations and bathroom fixtures compared by active concentration, safety compliance, and normalized cost per use.',
      editorialFocus: 'Active % & INCI checks · Safety standards · Real cost per use',
    },
    {
      slug: 'performance',
      indexNumber: '03',
      name: 'Performance',
      tagline: 'Connected tech, portable gear, daily nutrition & unit-cost comparisons.',
      description:
        'Durable consumer technology, field equipment, and daily consumables audited by compatibility rules, COAs, and multi-pack math.',
      editorialFocus: 'Published COAs · Fitment & power specs · Bundle checkout math',
    },
    {
      slug: 'recovery',
      indexNumber: '04',
      name: 'Recovery',
      tagline: 'Home water filtration, off-grid power, thermal gear & 5-year TCO math.',
      description:
        'Long-lifespan home and portable systems audited across safety certifications, power/plumbing gates, and 5-year ownership cost.',
      editorialFocus: 'Certifications & power rules · Warranty terms · 5-year TCO math',
    },
  ] satisfies PillarDefinition[],

  mediaKit: {
    architectureSnapshot: [
      {
        metric: '6-Tier',
        label: 'Commercial Search Architecture',
        detail:
          'Buying Guides + Single-SKU Reviews + Interactive Calculators + 1v1 Showdowns + Mechanism Briefs + Dispatches',
      },
      {
        metric: '100%',
        label: 'Brand-Safe Paid & Organic Charter',
        detail:
          'Zero unauthorized TM+ brand bidding · Zero fake coupon stuffing · Zero toolbar hijacking',
      },
      {
        metric: 'Sub-ID',
        label: 'Clean Attribution Bridge',
        detail:
          'Active-partner-only referral & session sub-ID attribution with clean canonical retail links',
      },
      {
        metric: '0%',
        label: 'Pay-for-Play Placement',
        detail:
          'Strict FTC 16 CFR Part 255 rel="sponsored noopener" compliance & verified retail unit math',
      },
    ],
    partnerStandards: [
      {
        label: 'Target Reader Intent',
        value:
          'High-intent shoppers comparing SKU specifications, COA transparency, compatibility rules, and real unit pricing prior to checkout.',
      },
      {
        label: 'Paid Search & TM+ Compliance',
        value:
          'Strict negative-keyword isolation on restricted brand terms unless explicitly authorized in writing by the merchant.',
      },
      {
        label: 'Coupon & Pricing Integrity',
        value:
          'Zero unverified promo-code scraping. Discount badges render strictly when an active partner code is issued and cart-tested.',
      },
      {
        label: 'Catalog & Spec Update SLA',
        value:
          '48-hour turnaround on verified MSRP changes, bundle updates, discontinued SKUs, and new lab certificates.',
      },
    ],
    editorialCalendar: [
      { month: 'January', pillar: 'Performance', theme: 'Annual Spec & Unit-Economics Reset' },
      { month: 'February', pillar: 'Sleep', theme: 'Sleep Environment & Ingredient Purity Audits' },
      { month: 'March', pillar: 'Beauty', theme: 'Spring Formulation & Fixture Benchmarks' },
      { month: 'April', pillar: 'Recovery', theme: 'Home & Portable Power 5-Year Ownership Math' },
      { month: 'May', pillar: 'Beauty', theme: 'Annual UV & Compliance Label Verification' },
      { month: 'June', pillar: 'Performance', theme: 'Summer Travel & Field Gear Durability Audit' },
      { month: 'July', pillar: 'Recovery', theme: 'Thermal & Filtration Certification Review' },
      { month: 'August', pillar: 'Sleep', theme: 'Nocturnal Comfort & Materials Deep-Dive' },
      { month: 'September', pillar: 'Performance', theme: 'Connected Tech Compatibility Gate Update' },
      { month: 'October', pillar: 'Recovery', theme: 'Long-Term Warranty & Spare-Parts Audit' },
      { month: 'November', pillar: 'Sleep', theme: 'Q4 Bundle Economics & Verified Direct-Store Pricing' },
      { month: 'December', pillar: 'Beauty', theme: 'Annual Transparency & Benchmark Review' },
    ],
  },
} as const;
