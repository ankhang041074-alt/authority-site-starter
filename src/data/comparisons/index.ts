import type { CompareArticle } from '@/types/editorial';
import { buildMerchantAffiliateUrl } from '@/data/affiliate-links.helper';

/**
 * STARTER DEMO COMPARISON (Tier 3):
 * Replace with your own head-to-head 1v1 comparisons during onboarding.
 */
export const comparisons: CompareArticle[] = [
  {
    slug: 'demo-apex-1000-vs-northridge-750',
    pillar: 'recovery',
    vertical: 'gear',
    categorySkin: 'outdoor-field',
    seoTitle: 'ApexFlow Core 1000 vs NorthRidge Nomad 750 (Demo)',
    seoDescription:
      'Demo 1v1 specification showdown comparing ApexFlow Core 1000 (1,024Wh) vs NorthRidge Nomad 750 (768Wh) across usable Wh, inverter power, and carry weight.',
    eyebrow: 'STARTER DEMO SHOWDOWN · 1,024WH VS. 768WH LIFEPO4',
    title: 'ApexFlow Core 1000 vs. NorthRidge Nomad 750: Usable Capacity vs. Carry Weight',
    sapo: 'Two demo LiFePO4 stations separated by $100 and 6.4 pounds. Here is how usable Watt-Hours, 400W vs. 240W solar MPPT ceilings, and 1,800W vs. 1,000W inverters decide which tier fits your rig.',
    quickVerdictSummary:
      'Pick ApexFlow Core 1000 ($599) for 33% more usable energy (870Wh vs. 653Wh), 1,800W AC headroom, and 400W solar MPPT; pick NorthRidge Nomad 750 ($499) only when keeping carry weight under 19 lb matters most.',
    authorSlug: 'hardware-specification-desk',
    reviewerSlug: 'unit-economics-evidence-desk',
    publishedAt: '2026-12-08',
    updatedAt: '2026-12-08',
    readTimeMinutes: 4,
    contenderA: {
      brand: 'ApexFlow Demo',
      name: 'Core 1000 (1,024Wh)',
      badge: 'BEST OVERALL VALUE',
      tagline: '1,024Wh LiFePO4 · 1,800W AC · 400W Solar MPPT',
      bestFor: 'Full-weekend coolers, 1,800W backup & 400W solar',
      specimenCode: 'DEMO-AF1000 · 1,024WH',
      imageUrl: '/images/demo/demo-apex-1000.webp',
      imageFit: 'contain',
      photoCredit: 'Starter Demo Studio',
      artworkPreset: 'expedition-backpack',
      priceDisplay: '$599.00',
      unitMetric: '$0.59 / Wh · 870Wh Usable',
      labScore: '9.1 / 10',
      ctaLabel: 'Check Price at ApexFlow Demo',
      ctaUrl: buildMerchantAffiliateUrl('https://apexflow-demo.example/products/core-1000'),
    },
    contenderB: {
      brand: 'NorthRidge Demo',
      name: 'Nomad 750 (768Wh)',
      badge: 'BEST MID-WEIGHT CARRY',
      tagline: '768Wh LiFePO4 · 1,000W AC · 18.2 lb Chassis',
      bestFor: 'Sub-19 lb solo trips, CPAP & quiet tent cabins',
      specimenCode: 'DEMO-NR750 · 768WH',
      imageUrl: '/images/demo/demo-northridge-750.webp',
      imageFit: 'contain',
      photoCredit: 'Starter Demo Studio',
      artworkPreset: 'expedition-backpack',
      priceDisplay: '$499.00',
      unitMetric: '$0.65 / Wh · 653Wh Usable',
      labScore: '8.6 / 10',
      ctaLabel: 'Check Price at NorthRidge Demo',
      ctaUrl: buildMerchantAffiliateUrl('https://northridge-demo.example/products/nomad-750'),
    },
    introDropCapParagraph:
      'Spending an extra $100 to move from a 768Wh mid-size battery up to a 1,024Wh flagship buys more than raw watt-hours—it also lifts your inverter headroom from 1,000W to 1,800W and expands solar MPPT input by 67%. The trade-off is an extra 6.4 pounds every time you lift the handle.',
    introParagraphs: [
      'This starter comparison shows the exact Tier-3 1v1 showdown format—complete with an above-the-fold executive verdict, structured spec matrix, mechanism cards, and clean decision rules.',
    ],
    headToHeadRows: [
      {
        criterion: 'Nameplate / Usable Capacity (85%)',
        contenderAValue: '1,024Wh (~870Wh usable DC)',
        contenderBValue: '768Wh (~653Wh usable DC)',
        winner: 'A',
      },
      {
        criterion: 'Continuous AC Inverter Output',
        contenderAValue: '1,800W Pure Sine Wave',
        contenderBValue: '1,000W Pure Sine Wave',
        winner: 'A',
      },
      {
        criterion: 'Maximum Solar MPPT Input',
        contenderAValue: '400W (11–60V Voc)',
        contenderBValue: '240W (11–50V Voc)',
        winner: 'A',
      },
      {
        criterion: 'Carry Weight & Footprint',
        contenderAValue: '24.6 lb (11.2 kg)',
        contenderBValue: '18.2 lb (8.3 kg)',
        winner: 'B',
      },
      {
        criterion: 'Sticker Price & $/Wh Ratio',
        contenderAValue: '$599.00 ($0.59/Wh)',
        contenderBValue: '$499.00 ($0.65/Wh)',
        winner: 'A',
      },
    ],
    ingredientSpotlights: [
      {
        tag: 'CAPACITY',
        title: 'Usable Watt-Hour Margin',
        mechanism:
          'At 85% regulated DC efficiency, the Core 1000 adds +217Wh of real off-grid reserve over the Nomad 750.',
        advantageNote: 'Edge: Core 1000 (+9 hrs on a cycling 60W cooler)',
      },
      {
        tag: 'SOLAR MPPT',
        title: 'Solar Recovery Speed',
        mechanism:
          'A 400W MPPT input recovers 576Wh of daily draw in roughly two peak sun hours, whereas 240W requires closer to 3.5 hours.',
        advantageNote: 'Edge: Core 1000 (67% faster solar intake)',
      },
      {
        tag: 'ERGONOMICS',
        title: 'Carry Weight & Fan Noise',
        mechanism:
          'At 18.2 lb with a sub-35 dB cooling curve, the Nomad 750 lifts effortlessly from SUV trunks to camp tables.',
        advantageNote: 'Edge: Nomad 750 (6.4 lb lighter)',
      },
      {
        tag: 'WARRANTY',
        title: 'Multi-Year Ownership Cost',
        mechanism:
          'Five-year cycle coverage on Core 1000 lowers annualized outlay to ~$120/yr versus ~$125/yr over four years on Nomad 750.',
        advantageNote: 'Edge: Core 1000 ($0.59/Wh + 5-yr term)',
      },
    ],
    prosCons: {
      contenderA: {
        pros: [
          '33% more usable capacity and 80% higher AC inverter output for only $100 more',
          '400W MPPT solar controller handles two 200W panels cleanly',
        ],
        cons: ['24.6 lb weight requires two hands for long carries'],
      },
      contenderB: {
        pros: [
          '6.4 lb lighter chassis with sub-35 dB quiet overnight fan curve',
          '$100 lower upfront cash outlay',
        ],
        cons: ['1,000W inverter cannot run high-draw coffee makers or induction stoves'],
      },
    },
    chooseThisIf: {
      chooseA: [
        'You want the best dollar-per-Wh value ($0.59/Wh) and room for 200W–400W solar arrays',
        'You occasionally run 1,200W–1,800W AC appliances during outages or camp mornings',
      ],
      chooseB: [
        'You lift your power station daily and strictly want a sub-19 lb chassis',
        'Your loads stay under 1,000W (laptops, CPAPs, 12V coolers, cameras)',
      ],
    },
    finalVerdict: {
      heading: 'Verdict: ApexFlow Demo Core 1000 Wins on Usable Wh per Dollar (9.1/10)',
      paragraphs: [
        'For most off-grid and home-backup buyers, paying $100 more for the Core 1000 is the smarter long-term investment: you gain +217Wh usable capacity, 800W extra inverter headroom, and faster 400W solar recharging.',
        'Choose the NorthRidge Nomad 750 specifically when compact trunk storage and sub-19 lb portability take priority over high-wattage AC appliances.',
      ],
    },
    faqs: [
      {
        question: 'Is the extra $100 for Core 1000 worth it over Nomad 750?',
        answer:
          'Yes on raw unit economics: Core 1000 drops cost per nameplate Watt-Hour from $0.65/Wh to $0.59/Wh while adding 800W of AC inverter capacity and a 5-year warranty.',
      },
      {
        question: 'Can both units run a 12V portable cooler overnight?',
        answer:
          'Yes—both include regulated 12V/10A DC outputs. At a 576Wh/day summer load, Core 1000 runs ~36.3 hours (~1.5 days) while Nomad 750 runs ~27.2 hours (~1.1 days).',
      },
    ],
    clusterLinks: {
      guideSlug: 'demo-portable-power-stations-lifepo4-guide',
      blogSlug: 'demo-lifepo4-usable-capacity-duty-cycle-guide',
      toolSlug: 'demo-unit-cost-roi-calculator',
      reviewSlugs: ['demo-apex-1000-power-station-review'],
    },
  },
];
