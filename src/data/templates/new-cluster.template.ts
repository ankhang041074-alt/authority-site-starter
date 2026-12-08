/**
 * ============================================================================
 * PRODUCTION COPY-PASTE TEMPLATES FOR NEW MULTI-TIER CLUSTERS (WELLNESS OR GEAR)
 * ============================================================================
 * Rules enforced automatically by `npm run validate:data`:
 * 1. `seoTitle` must be 25–60 chars; `seoDescription` must be 135–155 chars.
 * 2. `vertical` ('wellness' | 'gear') must match across Guide, Review, Compare, and Blog links.
 * 3. Calibrated scores span `5.0..9.5` (weighted `scoreBreakdown` weights MUST sum to `100`).
 * 4. Never populate `couponCode` unless `couponVerified: true` with an active merchant code.
 * 5. `studyFinding` is optional (`?`) on pure mechanical gear guides/reviews; if provided, verify
 *    exact PMID, title, journal, and year against `https://pubmed.ncbi.nlm.nih.gov/`.
 * 6. Run `npm run optimize:images` after adding product images to `public/images/<brand>/`.
 * 7. Attach `reviewSlugs: ['<slug>']` on parent Guide `clusterLinks` so cards & cluster links wire automatically.
 */

import type {
  BlogArticle,
  CompareArticle,
  GuideArticle,
  GuideProductItem,
  ReviewArticle,
} from '@/types/editorial';
import {
  buildMerchantAffiliateUrl,
  goaffproCta,
  retailerCta,
} from '@/data/affiliate-links.helper';

export const SAMPLE_GOAFFPRO_PRODUCT_SLOT: GuideProductItem = {
  id: 'sample-brand-flagship-sku',
  rank: 1,
  bestForBadge: 'BEST OVERALL & COA VERIFIED',
  brand: 'Brand Name',
  name: 'Full Product Name + Net Weight',
  subtitle: 'Concise 1-sentence specification summary of active payload and format.',
  imageUrl: '/images/demo/demo-apex-1000.webp',
  imageFit: 'contain',
  photoCredit: 'Brand Name',
  artworkPreset: 'botanical-jar',
  specimenCode: 'SKU #1 · THIRD-PARTY COA',
  price: 39.99,
  priceDisplay: '$39.99',
  servingsPerContainer: 30,
  servingUnitLabel: 'serving',
  servingsPerDay: 1,
  overallScore: 9.1,
  scoreBreakdown: [
    { label: 'COA & Contaminant Disclosure', score: 9.2, weight: 35 },
    { label: 'Active Ingredient Density', score: 9.1, weight: 30 },
    { label: 'Excipient Cleanliness', score: 9.0, weight: 20 },
    { label: 'Bundle Unit Economics', score: 9.0, weight: 15 },
  ],
  // Only enable couponCode when an active partner code is verified:
  // couponCode: 'PARTNER10',
  // couponVerified: true,
  specs: [
    { label: 'Active Payload', value: 'Exact disclosed milligram weight' },
    { label: 'Third-Party Lab', value: 'Published ISO/IEC 17025 Heavy-Metal & Microbial COA' },
    { label: 'Return Policy', value: '60-Day Direct Store Guarantee' },
  ],
  pros: [
    'Published lot-specific third-party COA covering Pb, As, Cd, and Hg',
    'Lower normalized cost per clinical serving than competing single bottles',
  ],
  cons: [
    'Honest trade-off (e.g., cold-storage requirement or subscription threshold)',
  ],
  whyWeLikeIt:
    'Audit desk rationale explaining why the verified spec sheet and unit math outperform alternatives.',
  verdictType: 'Save.',
  verdictDetail: 'Clear unit-cost summary ($1.33/serving retail, lower on direct bundle).',
  ctas: [
    goaffproCta('https://example-merchant.com/products/flagship-sku', {
      label: 'Check Price at Brand Name',
      primary: true,
      priceHint: '$1.33 / serving',
    }),
    retailerCta('Sephora', 'https://www.sephora.com/product/example-sku', {
      network: 'sephora',
    }),
  ],
};

export const SAMPLE_DURABLE_HARDWARE_SLOT: GuideProductItem = {
  id: 'sample-hardware-pack',
  rank: 1,
  bestForBadge: 'BEST ULTRALIGHT CARRY SPECIFICATION',
  brand: 'Hardware Brand',
  name: 'Model Name + Liters',
  subtitle: 'Composite laminate chassis audited for empty weight, internal clearance, and warranty.',
  imageUrl: '/images/demo/demo-apex-1000.webp',
  imageFit: 'contain',
  photoCredit: 'Hardware Brand',
  artworkPreset: 'expedition-backpack',
  specimenCode: 'MODEL #1 · X-PAC VX-21',
  price: 299.0,
  priceDisplay: '$299.00',
  durableOwnershipNote: '3.8 lb Empty · 5-Year Warranty · Free US Shipping',
  overallScore: 9.1,
  scoreBreakdown: [
    { label: 'Strength-to-Weight & Shell Engineering', score: 9.2, weight: 35 },
    { label: 'Payload & Compartment Geometry', score: 9.1, weight: 30 },
    { label: 'Carry-On Sizer & Access Architecture', score: 9.0, weight: 20 },
    { label: 'Direct Price & Warranty Terms', score: 9.0, weight: 15 },
  ],
  // Optional zero-byte pre-click official YouTube facade for mechanical demonstrations:
  // officialVideoEmbed: {
  //   videoId: 'OFFICIAL_YOUTUBE_ID',
  //   title: 'Official Butterfly Access Overview',
  //   sourceChannelName: 'Official Brand YouTube',
  // },
  specs: [
    { label: 'Empty Weight', value: '3.80 lb (1.72 kg)' },
    { label: 'Warranty & Trial', value: '5-Year Structural Warranty · 30-Day Returns' },
  ],
  pros: [
    'Waterproof composite laminate shell cuts empty carry weight vs. 1000D nylon',
    'Backed by multi-year structural warranty and direct bundle discounts',
  ],
  cons: ['Higher upfront outlay than entry-level polyester bags'],
  whyWeLikeIt: 'High payload-to-weight engineering backed by a multi-year manufacturer warranty.',
  verdictType: 'Splurge.',
  verdictDetail: 'Long-horizon durable carry investment amortized across years of field travel.',
  ctas: [
    goaffproCta('https://example-hardware.com/products/model-1', {
      label: 'Check Price at Hardware Brand',
      primary: true,
    }),
  ],
};

export const SAMPLE_GUIDE_ARTICLE_TEMPLATE: GuideArticle = {
  slug: 'best-sample-category-guide',
  pillar: 'performance',
  vertical: 'wellness',
  guideType: 'consumable',
  seoTitle: 'Best Sample Category (2026): COA & Cost-per-Dose Audit',
  seoDescription:
    'Independent specification and unit-cost audit comparing top contenders across published heavy-metal COAs, active dosing, and cost per daily serving.',
  leaderboardUnitColumnLabel: 'Cost / Verified Serving',
  eyebrow: 'PERFORMANCE · CATEGORY AUDIT · COA & UNIT MATH',
  title: 'The Best [Category Products] of 2026, Audited by COA & Cost per Dose',
  sapo: 'Two-sentence summary explaining the main formulation pitfalls in this category and how our audit desk normalized every contender by dose and cost.',
  authorSlug: 'formulation-coa-audit-desk',
  publishedAt: '2026-12-01',
  updatedAt: '2026-12-01',
  readTimeMinutes: 12,
  testingStatLine: '10 brands screened · Published COA & Supplement Facts audited · Prices checked Dec 2026',
  heroArtworkPreset: 'botanical-jar',
  heroCaption: 'FORMULATION AUDIT: Comparing published batch certificates, excipient decks, and unit cost.',
  shortVersionPicks: [
    {
      badge: 'Best Overall',
      productId: 'sample-brand-flagship-sku',
      productName: 'Brand Name — Full Product Name',
      summary: 'One-sentence summary of why #1 leads on COA transparency and unit math.',
    },
  ],
  introDropCapParagraph:
    'Opening paragraph unpacking label inflation, proprietary blends, or unit-cost traps in this category...',
  introParagraphs: [
    'Second paragraph summarizing our specification and cost-per-serving audit methodology.',
  ],
  medicalDisclaimer:
    'Educational formulation and unit-economics analysis only; consult a licensed clinician before starting new supplementation.',
  keyTakeaways: [
    'Key takeaway #1 on active milligram verification and excipient screening.',
    'Key takeaway #2 on multi-pack vs. single-unit cost per serving.',
  ],
  editorsPickSpotlight: {
    productId: 'sample-brand-flagship-sku',
    kicker: 'AUDIT DESK PICK · #1 OVERALL',
    headline: 'Why the #1 contender leads on published COA transparency & unit cost',
    rationale: 'Concise synthesis of verified formulation metrics and bundle pricing.',
    decisiveMetric: '9.4/10 Audit Score · $1.33 / serving',
  },
  testingMethodology: {
    heading: 'How Our Desk Audited Every Formula',
    paragraphs: ['Summary of COA screening, active-weight verification, and normalized unit-cost math.'],
  },
  products: [SAMPLE_GOAFFPRO_PRODUCT_SLOT],
  ritualTimeline: {
    eyebrow: 'THE RITUAL · DAILY PROTOCOL',
    heading: 'Timing & Dosing Protocol',
    subtitle: 'Practical daily cadence aligned with published literature.',
    steps: [
      {
        time: '07:30 AM',
        windowLabel: 'MORNING BASELINE',
        title: 'Step 1 of the daily protocol',
        instruction: 'Clear, actionable dosing and co-factor guidance.',
      },
    ],
  },
  studyFinding: {
    eyebrow: 'PRIMARY PUBMED LITERATURE',
    studyTitle:
      'Prebiotic effects of diet supplemented with the cultivated red seaweed Chondrus crispus or with fructo-oligo-saccharide on host immunity, colonic microbiota and gut microbial metabolites',
    journal: 'BMC Complementary and Alternative Medicine',
    year: 2015,
    studyDesign: 'Controlled Weaning-Rat Gut Microbiome & Plasma IgA/IgG Evaluation (Liu et al.)',
    keyFinding: 'Exact quantitative finding reported in the peer-reviewed paper.',
    limitations: 'Honest sample-size, model, or duration limitation of the cited study.',
    pubmedUrl: 'https://pubmed.ncbi.nlm.nih.gov/26271359/',
    pmid: 'PMID: 26271359',
  },
  bottomLine: {
    heading: 'The Bottom Line',
    paragraphs: ['Clear final recommendation segmented by budget and use case.'],
  },
  clusterLinks: {
    compareSlug: 'sample-brand-a-vs-brand-b',
    blogSlug: 'sample-ingredient-clinical-science',
    reviewSlugs: ['sample-brand-flagship-sku-review'],
  },
  faqs: [
    {
      question: 'Common buyer question #1?',
      answer: 'Direct, factual answer citing verified label or literature details.',
    },
  ],
};

export const SAMPLE_COMPARE_ARTICLE_TEMPLATE: CompareArticle = {
  slug: 'sample-brand-a-vs-brand-b',
  pillar: 'performance',
  vertical: 'wellness',
  seoTitle: 'Brand A vs. Brand B (2026): Spec & Cost-per-Dose Audit',
  seoDescription:
    'Side-by-side comparison of Brand A and Brand B across active milligram payloads, published heavy-metal COAs, excipients, and normalized cost per serving.',
  eyebrow: 'PERFORMANCE · HEAD-TO-HEAD SHOWDOWN',
  title: 'Brand A vs. Brand B: Which Formula Wins on Verified Potency & Cost per Dose?',
  sapo: 'Putting two category leaders side by side across Supplement Facts panels, published COAs, and daily unit cost.',
  quickVerdictSummary:
    'Choose Brand A for lower cost per verified dose ($1.33 vs. $1.80) and public COA sheets; choose Brand B when single-serve travel packets are required.',
  authorSlug: 'formulation-coa-audit-desk',
  publishedAt: '2026-12-01',
  updatedAt: '2026-12-01',
  readTimeMinutes: 8,
  introDropCapParagraph:
    'Opening paragraph framing the core formulation difference between Contender A and Contender B...',
  introParagraphs: ['Second paragraph explaining how unit-serving math separates the two.'],
  contenderA: {
    brand: 'Brand A',
    name: 'Flagship Formula A',
    badge: 'WINNER · POTENCY & VALUE',
    tagline: 'Disclosed clinical dose, public batch COA, and lower cost per serving.',
    priceDisplay: '$39.99',
    unitMetric: '$1.33 / serving (30 servings)',
    labScore: '9.1 / 10 Audit Score',
    bestFor: 'Long-term daily users prioritizing COA transparency and unit value',
    imageUrl: '/images/demo/demo-apex-1000.webp',
    imageFit: 'contain',
    photoCredit: 'Brand A',
    artworkPreset: 'botanical-jar',
    specimenCode: 'CONTENDER A · 30 SERVINGS',
    ctaLabel: 'Check Price at Brand A',
    ctaUrl: buildMerchantAffiliateUrl('https://example-merchant-a.com/products/formula-a'),
  },
  contenderB: {
    brand: 'Brand B',
    name: 'Competitor Formula B',
    badge: 'TRAVEL FORMAT RUNNER-UP',
    tagline: 'Pre-portioned travel packets at a higher cost per clinical dose.',
    priceDisplay: '$44.99',
    unitMetric: '$1.80 / serving (25 servings)',
    labScore: '8.2 / 10 Audit Score',
    bestFor: 'Carry-on travel routines prioritizing single-serve packets',
    imageUrl: '/images/demo/demo-northridge-750.webp',
    imageFit: 'contain',
    photoCredit: 'Brand B',
    artworkPreset: 'botanical-jar',
    specimenCode: 'CONTENDER B · 25 SERVINGS',
    ctaLabel: 'Check Price at Brand B',
    ctaUrl: buildMerchantAffiliateUrl('https://example-merchant-b.com/products/formula-b'),
  },
  headToHeadRows: [
    {
      criterion: 'Cost per Clinical Serving (Dec 2026)',
      contenderAValue: '$1.33 / serving',
      contenderBValue: '$1.80 / serving',
      winner: 'A',
    },
    {
      criterion: 'Third-Party Heavy Metal COA',
      contenderAValue: 'Public Lot-Matched ISO-17025 PDF',
      contenderBValue: 'Summary Statement Only',
      winner: 'A',
    },
  ],
  ingredientSpotlights: [
    {
      tag: '01 · ACTIVE BIOAVAILABILITY',
      title: 'Chelated vs. Buffered Form',
      mechanism: 'Comparison of active ingredient stoichiometry and chelation.',
      advantageNote: 'Advantage: Brand A',
    },
    {
      tag: '02 · EXCIPIENT PURITY',
      title: 'Carrier & Filler Audit',
      mechanism: 'Comparison of non-active carriers and sweeteners on the Supplement Facts panel.',
      advantageNote: 'Advantage: Brand A',
    },
    {
      tag: '03 · BUNDLE & SUBSCRIPTION MATH',
      title: 'Multi-Pack & Auto-Ship Tiers',
      mechanism: 'Comparison of verified direct-store bundle and subscription unit pricing.',
      advantageNote: 'Advantage: Brand A',
    },
    {
      tag: '04 · PACKAGING STABILITY',
      title: 'UV & Moisture Protection',
      mechanism: 'Comparison of container barrier specifications and TSA portability.',
      advantageNote: 'Advantage: Brand B for travel',
    },
  ],
  prosCons: {
    contenderA: {
      pros: ['26% lower cost per verified dose', 'Public batch COA documentation'],
      cons: ['Bulk jar is less compact for carry-on luggage'],
    },
    contenderB: {
      pros: ['Pre-measured travel packets'],
      cons: ['Higher monthly cost per active gram'],
    },
  },
  chooseThisIf: {
    chooseA: ['You want verified COA transparency and lower monthly spend.'],
    chooseB: ['You prioritize pre-portioned travel packets above unit cost.'],
  },
  finalVerdict: {
    heading: 'Final Verdict',
    paragraphs: ['Clear head-to-head conclusion funneling readers to the category guide.'],
  },
  clusterLinks: {
    guideSlug: 'best-sample-category-guide',
    blogSlug: 'sample-ingredient-clinical-science',
  },
  faqs: [
    {
      question: 'Should I stack both formulas together?',
      answer: 'No—choose one primary formula to avoid overlapping active intake.',
    },
  ],
};

export const SAMPLE_BLOG_ARTICLE_TEMPLATE: BlogArticle = {
  slug: 'sample-ingredient-clinical-science',
  pillar: 'performance',
  vertical: 'wellness',
  seoTitle: 'Active Ingredient Bioavailability: PubMed Trial Breakdown',
  seoDescription:
    'Peer-reviewed analysis of intestinal absorption kinetics, clinical trial dosing, and upper safety limits—separating primary PubMed evidence from hype.',
  eyebrow: 'PERFORMANCE · EVIDENCE & MECHANISMS',
  title: 'What Peer-Reviewed Trials Actually Show About [Active Ingredient] & Bioavailability',
  sapo: 'Pure informational literature review (zero mid-article affiliate links) synthesizing primary PubMed trials and routing commercial intent to sibling Compare and Guide pages.',
  authorSlug: 'unit-economics-evidence-desk',
  publishedAt: '2026-12-01',
  updatedAt: '2026-12-01',
  readTimeMinutes: 9,
  heroArtworkPreset: 'botanical-jar',
  heroCaption: 'MECHANISM BRIEF: Absorption kinetics and clinical dosing thresholds.',
  medicalDisclaimer:
    'Educational pharmacology and nutrition literature synthesis for informational purposes only.',
  keyTakeaways: [
    'Primary mechanistic takeaway #1.',
    'Common commercial marketing misconception #2.',
  ],
  introDropCapParagraph:
    'Opening scientific analysis grounded in peer-reviewed biochemistry...',
  sections: [
    {
      id: 'absorption-kinetics',
      heading: '1. Intestinal Absorption & Bioavailability Kinetics',
      paragraphs: [
        'Detailed mechanism breakdown without mid-article commercial links.',
      ],
      callout: {
        label: 'CLINICAL BENCHMARK',
        body: 'Effective daily intake range studied in human RCTs: 200–400 mg/day.',
      },
    },
  ],
  studyFinding: {
    eyebrow: 'PRIMARY LITERATURE',
    studyTitle:
      'Prebiotic effects of diet supplemented with the cultivated red seaweed Chondrus crispus or with fructo-oligo-saccharide on host immunity, colonic microbiota and gut microbial metabolites',
    journal: 'BMC Complementary and Alternative Medicine',
    year: 2015,
    studyDesign: 'Controlled Weaning-Rat Gut Microbiome & Plasma IgA/IgG Evaluation (Liu et al.)',
    keyFinding: 'Statistically significant finding from the primary study.',
    limitations: 'Explicit methodological limitations.',
    pubmedUrl: 'https://pubmed.ncbi.nlm.nih.gov/26271359/',
    pmid: 'PMID: 26271359',
  },
  clusterLinks: {
    compareSlug: 'sample-brand-a-vs-brand-b',
    guideSlug: 'best-sample-category-guide',
  },
  faqs: [
    {
      question: 'How long did clinical trials run before measuring outcomes?',
      answer: 'Most controlled human trials evaluated daily supplementation over 14 to 28 days.',
    },
  ],
};

/**
 * Standalone Single-Product Review slot (`/reviews/[slug]`):
 * Emits dedicated single-Product + nested Review Rich Snippet JSON-LD (zero Offer/InStock/?ref=/sameAs)
 * and auto-wires "Read Full Single-Product Review →" onto matching ProductReviewCard in parent Guide.
 * Aim for >= 1,200 rendered words across 4 analytical sections, 3 honest alternatives, and 5 buyer FAQs.
 */
export const SAMPLE_REVIEW_ARTICLE_TEMPLATE: ReviewArticle = {
  slug: 'sample-brand-flagship-sku-review',
  productId: 'sample-brand-flagship-sku',
  pillar: 'performance',
  vertical: 'wellness',
  categorySkin: 'wellness',
  guideType: 'consumable',
  seoTitle: 'Brand Flagship SKU Review (2026): COA & Real Price',
  seoDescription:
    'Independent Brand Flagship SKU review auditing third-party heavy-metal COAs, physical label specs, honest alternatives, and cost-per-dose math.',
  eyebrow: 'SINGLE-SKU LAB & LABEL REVIEW · BRAND NAME',
  title: 'Brand Name Flagship Product Review (2026): COA, Specs & Cost',
  sapo: 'Two-sentence executive summary stating verified payload, standout strength, and main trade-off or checkout tip.',
  authorSlug: 'formulation-coa-audit-desk',
  reviewerSlug: 'unit-economics-evidence-desk',
  publishedAt: '2026-12-01',
  updatedAt: '2026-12-01',
  readTimeMinutes: 8,
  product: SAMPLE_GOAFFPRO_PRODUCT_SLOT,
  executiveVerdict: {
    kicker: 'SINGLE-SKU VERDICT · 9.1 / 10 AUDIT SCORE',
    headline: 'Strong COA transparency and bundle value—with one clear caveat to verify before buying',
    rationale:
      'Concise 40–55 word Answer Capsule covering exact verified dose, testing scope, decisive checkout tier, and who should skip this SKU.',
    decisiveMetric: '9.1/10 Audit Score · $1.33 / serving · Verified Lot COA',
  },
  medicalDisclaimer:
    'Educational formulation and unit-economics analysis only; consult a licensed clinician before starting new supplementation.',
  keyTakeaways: [
    'Verified back-panel yield and active payload per serving.',
    'Single-unit vs. multi-pack checkout math and shipping threshold.',
    'Heavy-metal COA access method and lot-matching instructions.',
  ],
  introDropCapParagraph:
    'Opening paragraph framing the single SKU’s engineering or formulation thesis and key buyer verification steps...',
  sections: [
    {
      id: 'sample-label-spec-audit',
      heading: '1. Physical Label & Specification Breakdown',
      paragraphs: ['Detailed back-panel and ingredient/hardware breakdown.'],
      callout: {
        label: 'SPEC CHECK',
        body: 'Verify lot number and exact serving size printed on the back panel.',
      },
      evidenceTable: {
        caption: 'Flagship SKU Checkout & Unit Comparison',
        headers: ['Tier', 'Cart Total / Yield', 'Cost per Serving'],
        rows: [
          ['Single Unit', '$39.99 · 30 servings', '$1.33 / serving'],
        ],
      },
    },
    {
      id: 'sample-coa-testing-audit',
      heading: '2. COA & Contaminant Testing Scope',
      paragraphs: ['Transparent summary of published vs. on-request laboratory reports.'],
    },
    {
      id: 'sample-unit-economics',
      heading: '3. Bundle Pricing, Shipping & Return Policy',
      paragraphs: ['Exact landed cost comparison including shipping thresholds and warranty terms.'],
    },
    {
      id: 'sample-evidence-protocol',
      heading: '4. Usage Protocol & Primary Evidence Context',
      paragraphs: ['Accurate summary of clinical or engineering literature plus practical usage rules.'],
    },
  ],
  alternatives: [
    {
      name: 'Alternative Option #1',
      summary: 'When a competing or sibling SKU beats this product on price, format, or specs.',
      href: '/guides/best-sample-category-guide',
    },
    {
      name: 'Alternative Option #2',
      summary: 'Direct head-to-head alternative inside the same cluster.',
      href: '/compare/sample-brand-a-vs-brand-b',
    },
    {
      name: 'Alternative Option #3',
      summary: 'Unpartnered category benchmark alternative for honest comparison.',
    },
  ],
  studyFinding: SAMPLE_GUIDE_ARTICLE_TEMPLATE.studyFinding,
  bottomLine: {
    heading: 'Bottom Line: Should You Buy This Product?',
    paragraphs: ['Clear final buy/skip recommendation tied to exact verified pricing and fitment.'],
  },
  clusterLinks: {
    guideSlug: 'best-sample-category-guide',
    compareSlug: 'sample-brand-a-vs-brand-b',
    blogSlug: 'sample-ingredient-clinical-science',
  },
  faqs: [
    {
      question: 'Key pre-purchase question #1?',
      answer: 'Direct, verified factual answer referencing label, warranty, or shipping specs.',
    },
    {
      question: 'Key pre-purchase question #2?',
      answer: 'Direct, verified factual answer.',
    },
    {
      question: 'Key pre-purchase question #3?',
      answer: 'Direct, verified factual answer.',
    },
    {
      question: 'Key pre-purchase question #4?',
      answer: 'Direct, verified factual answer.',
    },
    {
      question: 'Key pre-purchase question #5?',
      answer: 'Direct, verified factual answer.',
    },
  ],
};
