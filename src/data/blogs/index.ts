import type { BlogArticle } from '@/types/editorial';

/**
 * STARTER DEMO MECHANISM BRIEF (Tier 4 — Zero Affiliate CTAs):
 * Replace with your own zero-affiliate buyer-question and troubleshooting briefs.
 */
export const blogs: BlogArticle[] = [
  {
    slug: 'demo-lifepo4-usable-capacity-duty-cycle-guide',
    pillar: 'recovery',
    vertical: 'gear',
    categorySkin: 'outdoor-field',
    seoTitle: 'LiFePO4 Usable Wh & Duty-Cycle Runtime Math (Demo)',
    seoDescription:
      'Zero-affiliate technical explainer breaking down usable LiFePO4 battery efficiency (85%), appliance duty cycles, and solar MPPT sizing formulas.',
    eyebrow: 'STARTER DEMO BRIEF · ZERO-AFFILIATE ENGINEERING EXPLAINER',
    title: 'How LiFePO4 Usable Capacity, Duty Cycle & 0.75 MPPT Solar Math Actually Work',
    sapo: 'Why multiplying rated watts by 24 hours overestimates portable power needs—and the exact 3-step formula to size LiFePO4 batteries and solar panels accurately.',
    authorSlug: 'hardware-specification-desk',
    reviewerSlug: 'unit-economics-evidence-desk',
    publishedAt: '2026-12-08',
    updatedAt: '2026-12-08',
    readTimeMinutes: 4,
    heroImageUrl: '/images/demo/demo-power-hero.webp',
    heroImageFit: 'cover',
    heroPhotoCredit: 'Starter Demo Studio',
    heroArtworkPreset: 'expedition-backpack',
    heroCaption:
      'TIER 4 ZERO-AFFILIATE BRIEF: Pure educational buyer-question explainers build topical authority and funnel ready-to-buy readers back into your Buying Guides and Calculators.',
    keyTakeaways: [
      'Usable Wh = Nameplate Wh × 0.85 on regulated 12V DC output (accounting for BMS reserves and DC-DC regulation).',
      'Daily Wh = Rated Running Watts × 24 × Duty Cycle Fraction—cycling appliances draw peak power only part of each hour.',
      'Minimum Solar Panel Watts = Daily Wh ÷ (Peak Sun Hours × 0.75), rounded up to the next standard 100W panel.',
    ],
    medicalDisclaimer:
      'Educational engineering notice: Electrical runtime models assume steady-state ambient temperatures and clean DC wiring. Always observe manufacturer Voc solar limits and circuit fusing guidelines.',
    introDropCapParagraph:
      'Most first-time buyers misjudge off-grid battery sizing because nameplate stickers tell only half the story. Two physics multipliers govern real runtime: the usable discharge efficiency of your battery chemistry and the fractional duty cycle of thermostatically controlled appliances.',
    sections: [
      {
        id: 'usable-capacity-vs-nameplate',
        heading: '1. Nameplate Watt-Hours vs. Usable Regulated Output',
        paragraphs: [
          'A lithium iron phosphate (LiFePO4) battery bank never delivers 100% of its printed Watt-Hour rating at the output jack. Every station reserves a safety floor inside the Battery Management System (BMS) to prevent deep cell damage, and stepping pack voltage to regulated 12V DC consumes roughly 8%–10% in conversion heat. Together, those losses leave approximately 85% usable energy on DC outputs—turning a 1,024Wh bank into ~870Wh of real work.',
          'Running the same load through the 110V AC inverter drops usable efficiency further toward 78%–80% because the inverter consumes 10W–20W of continuous standby power whenever switched on. Plugging coolers, laptops, and routers directly into regulated 12V DC or USB-C PD ports stretches overnight runtime immediately without spending a dollar on extra batteries.',
        ],
      },
      {
        id: 'duty-cycle-and-runtime-hours',
        heading: '2. Computing Real Daily Wh and Off-Grid Runtime Hours',
        paragraphs: [
          'Continuous resistive loads (like a 60W lamp) draw 60W every minute they stay on. Thermostatically cycled loads (such as portable refrigerators or intermittent workstations) alternate between peak draw and idle standby. Multiplying Active Watts × 24 hours × Duty Cycle Fraction produces realistic daily consumption: a 60W device running at a 40% duty cycle draws 60 × 24 × 0.40 = 576 Wh/day (~24.0W continuous average).',
          'Once you know both Usable Wh and Daily Wh, off-grid runtime in hours equals (Usable Wh ÷ Daily Wh) × 24. For a 1,024Wh LiFePO4 station (870Wh usable) supporting 576 Wh/day, runtime equals (870 ÷ 576) × 24 = 36.3 hours (~1.5 days) without any solar input.',
        ],
        evidenceTable: {
          caption: 'REFERENCE RUNTIME & SOLAR SIZING TABLE (60W LOAD @ 40% DUTY = 576 WH/DAY)',
          headers: ['Battery Bank (85% Usable)', 'Est. Runtime (No Solar)', 'Min Solar @ 5h Sun'],
          rows: [
            ['512Wh Pack (435Wh usable)', '18.1 hrs (~0.8 days)', '200W Panel (154W exact)'],
            ['768Wh Pack (653Wh usable)', '27.2 hrs (~1.1 days)', '200W Panel (154W exact)'],
            ['1,024Wh Pack (870Wh usable)', '36.3 hrs (~1.5 days)', '200W Panel (154W exact)'],
            ['2,048Wh Pack (1,741Wh usable)', '72.5 hrs (~3.0 days)', '200W Panel (154W exact)'],
          ],
        },
      },
      {
        id: 'solar-mppt-derating-factor',
        heading: '3. Why Solar Panels Require a 0.75 Real-World MPPT Factor',
        paragraphs: [
          'Solar panels are rated under laboratory Standard Test Conditions (STC) at 25°C cell temperature and perpendicular noon light. Outdoors, hot dark cells lose output voltage, flat roof angles miss peak sun geometry, and passing haze trims harvest—typically yielding ~75% of nameplate wattage across local Peak Sun Hours.',
          'Dividing 576 Wh/day by (5 Peak Sun Hours × 0.75 = 3.75) yields 154W exact break-even, meaning a single 200W folding panel restores your daily load with healthy cloud margin.',
        ],
        callout: {
          label: 'VOLTAGE CEILING GUARDRAIL',
          body: 'Never exceed your power station’s maximum solar open-circuit voltage (Voc). Cold winter mornings increase panel Voc by 10%–15% above rated specs.',
        },
      },
    ],
    faqs: [
      {
        question: 'Why does the runtime formula multiply (Usable Wh / Daily Wh) by 24?',
        answer:
          'Because Usable Wh divided by Daily Wh gives runtime in days. Multiplying by 24 converts days into exact hours (for example, 1.51 days × 24 = 36.3 hours).',
      },
      {
        question: 'Why are Tier-4 blog briefs kept 100% free of affiliate buy buttons?',
        answer:
          'Zero-affiliate educational explainers match pure informational search intent, earn natural citations from AI engines, and route high-intent readers cleanly into your Buying Guide and Calculator.',
      },
    ],
    clusterLinks: {
      guideSlug: 'demo-portable-power-stations-lifepo4-guide',
      compareSlug: 'demo-apex-1000-vs-northridge-750',
      toolSlug: 'demo-unit-cost-roi-calculator',
      reviewSlugs: ['demo-apex-1000-power-station-review'],
    },
  },
];
