import type { InteractiveToolArticle, InteractiveToolKind } from '@/types/editorial';
import { buildMerchantAffiliateUrl } from '@/data/affiliate-links.helper';

/**
 * TIER 6 INTERACTIVE BUYER CALCULATORS (`/tools` + `/tools/[slug]`):
 * Replace with niche-specific calculators and mirror exact formulas in
 * `getToolReferenceFormula()` so `/llms-full.txt` and `/api/markdown` expose
 * deterministic equations to non-JS AI crawlers.
 */
export const tools: InteractiveToolArticle[] = [
  {
    slug: 'demo-unit-cost-roi-calculator',
    toolKind: 'unit-cost-roi-calculator',
    pillar: 'recovery',
    vertical: 'gear',
    categorySkin: 'outdoor-field',
    seoTitle: 'Demo LiFePO4 Battery Runtime & Solar Sizing Calculator',
    seoDescription:
      'Free starter calculator estimating daily Wh energy draw, LiFePO4 off-grid runtime hours, and minimum solar wattage with transparent deterministic math.',
    eyebrow: 'STARTER DEMO TOOL · DETERMINISTIC POWER & SOLAR CALCULATOR',
    title: 'Starter Demo: LiFePO4 Battery Runtime & Minimum Solar Array Calculator',
    sapo: 'Dial in battery Watt-Hours, active appliance load, duty cycle, and daily peak sun hours to calculate exact daily Wh consumption, off-grid runtime hours, and recommended solar panel size.',
    authorSlug: 'hardware-specification-desk',
    reviewerSlug: 'unit-economics-evidence-desk',
    publishedAt: '2026-12-08',
    updatedAt: '2026-12-08',
    readTimeMinutes: 3,
    heroImageUrl: '/images/demo/demo-power-hero.webp',
    heroImageFit: 'cover',
    heroPhotoCredit: 'Starter Demo Studio',
    heroArtworkPreset: 'expedition-backpack',
    heroCaption:
      'TIER 6 INTERACTIVE CALCULATOR DEMO: Client-side zero-signup utility backed by explicit reference formulas exposed to search engines and AI crawlers.',
    introDropCapParagraph:
      'Interactive calculators turn static affiliate guides into high-retention buyer utilities that earn organic links and keep readers engaged before checkout. This starter widget models LiFePO4 usable capacity (85%), fractional appliance duty cycles, and 0.75 real-world MPPT solar derating with deterministic formulas mirrored directly to `/llms-full.txt` and `/api/markdown`.',
    keyTakeaways: [
      'Default baseline (1,024Wh LiFePO4, 60W load, 40% duty, 5h sun): 576 Wh/day (~24.0W avg), 36.3 hrs (~1.5 days from 870Wh usable), and 200W solar panel (154W exact break-even).',
      'Always convert runtime days to hours with `× 24` and assert baseline SSR outputs in Vitest so unit bugs can never ship silently.',
      'Keep FTC disclosure strictly above the matched partner recommendation card and never render unverified promo codes.',
    ],
    medicalDisclaimer:
      'Starter calculator notice: Runtime figures model steady-state pre-chilled or regulated DC loads at 85% LiFePO4 usable capacity. Verify inverter surge ratings and solar Voc ceilings on your specific hardware manual.',
    compatibilityGate: {
      eyebrow: 'SIZING GUARDRAILS · VERIFY BEFORE BUYING',
      heading: 'Three Checks That Prevent Under-Sized Off-Grid Purchases',
      rules: [
        {
          status: 'supported',
          title: 'Regulated 12V DC & USB-C PD Loads (85% Usable Factor)',
          detail:
            'Running compatible loads directly on regulated 12V DC avoids AC inverter standby draw and matches the calculator’s 85% usable model.',
        },
        {
          status: 'conditional',
          title: '110V AC Inverter Loads (~12%–18% Additional Overhead)',
          detail:
            'If your appliance requires the AC inverter, subtract roughly 15% from calculated DC runtime hours to account for conversion losses.',
        },
        {
          status: 'unsupported',
          title: 'Solar Arrays Exceeding Controller Voc Ceiling',
          detail:
            'Always confirm maximum solar open-circuit voltage (Voc) before wiring panels in series.',
        },
      ],
    },
    productOptions: [
      {
        id: 'demo-apex-1000',
        brand: 'ApexFlow Demo',
        name: 'Core 1000 Portable Power Station (1,024Wh)',
        badge: 'Best Overall 1kWh Tier',
        priceDisplay: '$599.00',
        keyMetric: '870Wh Usable · 1,800W AC · 400W Solar',
        summary:
          'Balanced 1,024Wh LiFePO4 station delivering ~36.3 hrs at 576 Wh/day with fast 400W MPPT solar recovery and a 5-year warranty.',
        ctaLabel: 'Check Price at ApexFlow Demo',
        ctaUrl: buildMerchantAffiliateUrl('https://apexflow-demo.example/products/core-1000'),
        reviewHref: '/reviews/demo-apex-1000-power-station-review',
      },
      {
        id: 'demo-northridge-750',
        brand: 'NorthRidge Demo',
        name: 'Nomad 750 Compact Power Station (768Wh)',
        badge: 'Best Mid-Weight Carry',
        priceDisplay: '$499.00',
        keyMetric: '653Wh Usable · 18.2 lb · Quiet 33 dB',
        summary:
          'Lightweight 18.2 lb LiFePO4 pack delivering ~27.2 hrs at 576 Wh/day for solo rigs and portable offices.',
        ctaLabel: 'Check Price at NorthRidge Demo',
        ctaUrl: buildMerchantAffiliateUrl('https://northridge-demo.example/products/nomad-750'),
      },
      {
        id: 'demo-trailvolt-500',
        brand: 'TrailVolt Demo',
        name: 'Mini 500 Entry Pack (512Wh)',
        badge: 'Compact Weekend Entry',
        priceDisplay: '$329.00',
        keyMetric: '435Wh Usable · 12.8 lb · 120W Solar',
        summary:
          'Entry 512Wh pack suited for electronics, routers, and overnight light loads.',
        ctaLabel: 'Check Price at TrailVolt Demo',
        ctaUrl: buildMerchantAffiliateUrl('https://trailvolt-demo.example/products/mini-500'),
      },
    ],
    sections: [
      {
        id: 'calculator-formula-breakdown',
        heading: '1. Exact Equations Used by This Calculator',
        paragraphs: [
          'Usable battery energy equals Nameplate Wh × 0.85 for modern LiFePO4 packs operating through regulated DC ports. Daily appliance energy equals Active Watts × 24 × (Duty Cycle % ÷ 100), so a 60W device running at 40% duty consumes 576 Wh/day (~24.0W continuous average).',
          'Off-grid runtime hours equal (Usable Wh ÷ Daily Wh) × 24—producing 36.3 hrs (~1.5 days) on a 1,024Wh station (870Wh usable). Minimum solar wattage equals Daily Wh ÷ (Peak Sun Hours × 0.75), rounded up to the nearest 100W panel tier (154W exact -> 200W panel at 5 peak sun hours).',
        ],
        evidenceTable: {
          caption: 'WORKED BASELINE BENCHMARKS (60W LOAD @ 40% DUTY = 576 WH/DAY, 5H SUN)',
          headers: ['Station Capacity (85% Usable)', 'Off-Grid Runtime', 'Min Solar Panel'],
          rows: [
            ['512Wh LiFePO4 (435Wh usable)', '18.1 hrs (~0.8 days)', '200W Panel (154W exact)'],
            ['768Wh LiFePO4 (653Wh usable)', '27.2 hrs (~1.1 days)', '200W Panel (154W exact)'],
            ['1,024Wh LiFePO4 (870Wh usable)', '36.3 hrs (~1.5 days)', '200W Panel (154W exact)'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'How does the default 1,024Wh + 60W @ 40% duty calculation work?',
        answer:
          'Usable capacity is 1,024 × 0.85 = 870Wh. Daily draw is 60 × 24 × 0.40 = 576 Wh/day. Dividing 870 by 576 gives 1.51 days, which multiplied by 24 equals 36.3 hours.',
      },
      {
        question: 'Why does the calculator recommend a 200W panel when exact break-even is 154W?',
        answer:
          'Portable solar panels are sold in standard 100W increments (100W, 200W, 400W). Rounding 154W up to 200W ensures real cloud-cover margin.',
      },
      {
        question: 'How do I adapt this tool for my own affiliate niche?',
        answer:
          'Add your new `InteractiveToolKind` in `src/types/editorial.ts`, implement its widget in `InteractiveBuyerToolClient.tsx`, register its metadata + `getToolReferenceFormula()` here, and run `npm run check:all`.',
      },
      {
        question: 'Why does the calculator expose its formula to /llms-full.txt and /api/markdown?',
        answer:
          'Most AI search crawlers do not execute client-side JavaScript controls. Publishing the exact deterministic equation and worked baseline guarantees accurate AI citations.',
      },
    ],
    clusterLinks: {
      guideSlug: 'demo-portable-power-stations-lifepo4-guide',
      compareSlug: 'demo-apex-1000-vs-northridge-750',
      blogSlug: 'demo-lifepo4-usable-capacity-duty-cycle-guide',
      reviewSlugs: ['demo-apex-1000-power-station-review'],
    },
  },
];

export interface ToolReferenceFormula {
  formula: string;
  baseline: string;
}

const TOOL_REFERENCE_FORMULAS: Record<InteractiveToolKind, ToolReferenceFormula> = {
  'unit-cost-roi-calculator': {
    formula:
      'Usable Wh = round(Battery Wh × 0.85); Daily Wh = round(Load Watts × 24 × (Duty % / 100)); Runtime Hours = round1((Usable Wh / Daily Wh) × 24); Runtime Days = round1(Runtime Hours / 24); Min Solar W = max(100, ceil((Daily Wh / (Peak Sun Hours × 0.75)) / 100) × 100).',
    baseline:
      'Default 1,024Wh LiFePO4 (870Wh usable), 60W load at 40% duty, 5h peak sun: 576 Wh/day (~24.0W avg), 36.3 hrs (~1.5 days) off-grid runtime, 200W solar panel (154W exact break-even).',
  },
};

export function getToolReferenceFormula(
  toolKind: InteractiveToolKind,
): ToolReferenceFormula {
  return TOOL_REFERENCE_FORMULAS[toolKind];
}
