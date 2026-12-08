import type { GuideArticle } from '@/types/editorial';
import { buildMerchantAffiliateUrl, goaffproCta } from '@/data/affiliate-links.helper';

/**
 * STARTER DEMO GUIDE (Tier 1/2):
 * Replace this file with your own audited buying guides during onboarding
 * (see `AI_ONBOARDING_PLAYBOOK.md` Phase 2 & 4). Every fictional `.example` URL
 * below keeps the starter 100% clean until you add real verified merchants.
 */
export const demoPortablePowerGuide: GuideArticle = {
  slug: 'demo-portable-power-stations-lifepo4-guide',
  pillar: 'recovery',
  vertical: 'gear',
  categorySkin: 'outdoor-field',
  guideType: 'durable',
  seoTitle: 'Demo Guide: Portable LiFePO4 Power Stations (2026)',
  seoDescription:
    'Starter spec guide comparing 3 demo LiFePO4 portable power stations across usable Wh, inverter efficiency, solar MPPT ceilings, and 5-year life.',
  eyebrow: 'STARTER DEMO GUIDE · OFF-GRID POWER & BATTERY SPECS',
  title: 'Starter Demo Guide: Best Portable LiFePO4 Power Stations Compared by Usable Wh',
  sapo: 'A complete white-label 6-tier reference cluster showing how weighted scorecards, compatibility gates, checkout guardrails, and unit-cost math work out of the box. Replace with your own niche products before publishing.',
  authorSlug: 'hardware-specification-desk',
  reviewerSlug: 'unit-economics-evidence-desk',
  publishedAt: '2026-12-08',
  updatedAt: '2026-12-08',
  readTimeMinutes: 10,
  testingStatLine: '3 Demo SKUs Audited · Usable Wh & MPPT Solar Math · 5-Year Cycle Rubric',
  heroImageUrl: '/images/demo/demo-power-hero.webp',
  heroImageFit: 'cover',
  heroPhotoCredit: 'Starter Demo Studio',
  heroArtworkPreset: 'expedition-backpack',
  heroCaption:
    'STARTER REFERENCE CLUSTER: Replace these demo specifications and synthetic studio images with real audited products from your target niche.',
  buyingDecision: {
    heading: 'Match Your Real Daily Watt-Hours Before Choosing a Battery Tier',
    intro:
      'Nameplate Watt-Hours never equal usable runtime. Size your bank at 85% usable capacity for regulated 12V DC loads and confirm peak inverter surge before buying.',
    placement: 'after-price-table',
    options: [
      {
        label: 'Best Overall 1kWh Tier',
        productId: 'demo-apex-1000',
        detail: 'Balanced 1,024Wh LiFePO4 bank (870Wh usable), 1,800W inverter, and 400W MPPT solar input.',
      },
      {
        label: 'Best Mid-Size Weight/Wh',
        productId: 'demo-northridge-750',
        detail: 'Lighter 768Wh carry footprint for overnight coolers, CPAP machines, and field laptops.',
      },
      {
        label: 'Compact Weekend Entry',
        productId: 'demo-trailvolt-500',
        detail: 'Sub-$350 512Wh pack built strictly for phones, lights, routers, and short overnight runs.',
      },
    ],
  },
  shortVersionPicks: [
    {
      badge: 'BEST OVERALL · 1,024WH',
      productId: 'demo-apex-1000',
      productName: 'ApexFlow Core 1000',
      anchorId: 'product-demo-apex-1000',
      summary: 'Highest usable Wh per dollar with 3,500-cycle LiFePO4 cells and 400W solar MPPT.',
      unitMetric: '$0.59 / Wh · 870Wh Usable',
      ctaLabel: 'Check Price at ApexFlow Demo',
      ctaUrl: buildMerchantAffiliateUrl('https://apexflow-demo.example/products/core-1000'),
    },
    {
      badge: 'BEST MID-WEIGHT · 768WH',
      productId: 'demo-northridge-750',
      productName: 'NorthRidge Nomad 750',
      anchorId: 'product-demo-northridge-750',
      summary: 'Compact 18.2 lb carry chassis with quiet sub-35 dB cooling and regulated 12V socket.',
      unitMetric: '$0.65 / Wh · 653Wh Usable',
      ctaLabel: 'Check Price at NorthRidge Demo',
      ctaUrl: buildMerchantAffiliateUrl('https://northridge-demo.example/products/nomad-750'),
    },
    {
      badge: 'BUDGET WEEKEND · 512WH',
      productId: 'demo-trailvolt-500',
      productName: 'TrailVolt Mini 500',
      anchorId: 'product-demo-trailvolt-500',
      summary: 'Entry-level 512Wh station suited for electronics and light camping—skip for high-draw kitchens.',
      unitMetric: '$0.64 / Wh · 435Wh Usable',
      ctaLabel: 'Check Price at TrailVolt Demo',
      ctaUrl: buildMerchantAffiliateUrl('https://trailvolt-demo.example/products/mini-500'),
    },
  ],
  editorsPickSpotlight: {
    kicker: 'STARTER DEMO #1 PICK',
    productId: 'demo-apex-1000',
    headline: 'ApexFlow Core 1000 balances 870Wh usable output with 400W MPPT solar.',
    rationale:
      'Among our three starter reference units, the Core 1000 hits the strongest dollar-per-usable-watt-hour ratio ($0.59/Wh) while retaining a 1,800W pure sine wave inverter, 3,500-cycle LiFePO4 longevity, and regulated 12V DC output without forcing unnecessary 2kWh weight.',
    decisiveMetric: '1,024Wh Nameplate (~870Wh Usable) · 400W Solar Input · 5-Yr Warranty',
  },
  keyTakeaways: [
    'Use 85% usable capacity for real planning: a 1,024Wh LiFePO4 battery delivers roughly 870Wh via regulated 12V DC and closer to 800Wh through an AC inverter.',
    'Check MPPT solar voltage ceilings before pairing panels: exceeding open-circuit voltage (Voc) damages charge controllers even when panel wattage looks safe.',
    'Skip oversized 2,000Wh stations if you only run a 45W–60W load and recharge daily with a 200W folding panel.',
    'Replace this entire demo cluster with your own verified niche data before going live on Google.',
  ],
  compatibilityGate: {
    eyebrow: 'ELECTRICAL & SOLAR INPUT GATE · CHECK BEFORE BUYING',
    heading: 'Appliance Loads & Solar Arrays That Pass or Exceed Portable Limits',
    rules: [
      {
        status: 'supported',
        title: '12V DC Coolers, CPAPs, Laptops, Routers & 100W–400W Portable Solar',
        detail:
          'Regulated 12V/10A DC outputs and 100W USB-C PD ports avoid AC inverter idle overhead and maximize overnight runtime.',
      },
      {
        status: 'conditional',
        title: '1,200W–1,500W Induction Cooktops, Coffee Makers & Hair Dryers',
        detail:
          'Requires a 1,800W+ continuous pure sine wave inverter (Core 1000 tier). High-wattage heat loads empty a 1kWh bank in under 45 minutes.',
      },
      {
        status: 'unsupported',
        title: '240V Well Pumps, Central HVAC & Series Solar Arrays Over 60V Voc',
        detail:
          'Never wire panels in series above the controller maximum open-circuit voltage (Voc); verify cold-weather Voc margin before plugging in.',
      },
    ],
  },
  beforeYouCheckout: {
    eyebrow: 'BEFORE YOU CHECKOUT · STARTER VERIFICATION CHECKLIST',
    heading: '4 Checkout Facts to Verify on Every Real Partner Store',
    summary:
      'Use this card structure on every real guide and single-SKU review so buyers see real shipping thresholds, warranty registration perks, and return rules before clicking out.',
    items: [
      {
        label: 'Free Shipping Threshold',
        value: 'Verify exact cart floor (e.g., Free US Ground over $199) on merchant shipping policy page.',
        tone: 'positive',
      },
      {
        label: 'Return Window & Restocking',
        value: 'Document exact return days (e.g., 30 days) and whether buyer pays return freight on heavy LiFePO4 units.',
        tone: 'neutral',
      },
      {
        label: 'Warranty & Registration',
        value: 'Confirm base warranty vs. extended direct-store registration (e.g., 5 years on LiFePO4 cycles).',
        tone: 'positive',
      },
      {
        label: 'Verified Reader Code Rule',
        value: 'Only show a discount badge when cart-tested and set `couponVerified: true`—never scrape unverified codes.',
        tone: 'caution',
      },
    ],
  },
  ownerFeedback: {
    eyebrow: 'OWNER FEEDBACK TEMPLATE · HONEST PROS & COMPLAINTS',
    heading: 'What Real Buyers Praise vs. Common Field Complaints',
    contextNote:
      'Synthesize recurring verified-owner patterns from merchant reviews and independent forums—never fabricate testimonials.',
    praise: [
      'Regulated 12V socket holds steady voltage overnight so 12V coolers do not trip low-voltage protection early.',
      'Fast AC wall charging (0–80% in ~60 minutes) simplifies last-minute pre-trip preparation.',
      'Quiet fan curve below 300W load keeps camp tents and home offices undisturbed.',
    ],
    complaints: [
      'Leaving the AC inverter button switched on overnight burns ~15W–20W of standby power even with nothing plugged in.',
      'Proprietary solar adapter cables sometimes require an extra XT60-to-MC4 lead for third-party panels.',
    ],
  },
  medicalDisclaimer:
    'Starter demonstration notice: All product specifications and brands in this starter template (`*.example`) are illustrative placeholders built to validate the 6-tier engine. Replace with audited real-world specifications before indexing your live domain.',
  introDropCapParagraph:
    'Comparing portable LiFePO4 power stations by headline watt-hours alone hides the three specifications that decide real-world runtime: regulated DC output efficiency, continuous inverter headroom, and solar MPPT recharge ceiling. This starter guide demonstrates the exact 6-tier data structure, weighted rubric validation, and buyer-first layout ready for your niche.',
  introParagraphs: [
    'Every buying guide in this engine couples structured product scorecards with transparent trade-offs, hardware compatibility gates, and linked single-SKU reviews, 1v1 showdowns, zero-affiliate mechanism explainers, and interactive buyer calculators.',
  ],
  testingMethodology: {
    heading: 'How Our Specification & Unit-Economics Rubric Works',
    scoringWeights: [
      { label: 'Usable Capacity & Cell Longevity', weight: 35 },
      { label: 'Inverter Output & Port Architecture', weight: 25 },
      { label: 'Solar MPPT & Recharge Speed', weight: 20 },
      { label: 'Dollar-per-Wh & Warranty Terms', weight: 20 },
    ],
    paragraphs: [
      'We evaluate portable power hardware strictly on verifiable specification sheets and deterministic math—never subjective marketing slogans. Usable Capacity & Cell Longevity (35%) rewards UL-certified LiFePO4 chemistry rated for 3,000+ cycles to 80% capacity alongside regulated 12V DC output.',
      'Inverter Output & Port Architecture (25%) checks continuous pure sine wave wattage, USB-C PD 100W ports, and quiet thermal profiles. Solar MPPT & Recharge Speed (20%) measures practical field recharge hours, while Dollar-per-Wh & Warranty Terms (20%) normalizes sticker price against usable Watt-Hours and documented multi-year coverage.',
    ],
  },
  products: [
    {
      id: 'demo-apex-1000',
      rank: 1,
      bestForBadge: 'BEST OVERALL · 1,024WH LIFEPO4 & 400W MPPT',
      brand: 'ApexFlow Demo',
      name: 'Core 1000 Portable LiFePO4 Power Station (1,024Wh)',
      subtitle:
        'Balanced 1kWh LiFePO4 workhorse pairing 870Wh regulated DC output, 1,800W continuous AC inverter, and 400W MPPT solar input.',
      imageUrl: '/images/demo/demo-apex-1000.webp',
      imageFit: 'contain',
      photoCredit: 'Starter Demo Studio',
      artworkPreset: 'expedition-backpack',
      specimenCode: 'DEMO-AF1000 · 1,024WH · 1,800W AC',
      sku: 'DEMO-AF1000',
      price: 599.0,
      priceDisplay: '$599.00',
      durableOwnershipNote: '$0.59/Wh · 3,500+ Cycles · 5-Yr Warranty',
      overallScore: 9.1,
      scoreBreakdown: [
        { label: 'Usable Capacity & Cell Longevity', score: 9.2, weight: 35 },
        { label: 'Inverter Output & Port Architecture', score: 9.2, weight: 25 },
        { label: 'Solar MPPT & Recharge Speed', score: 9.0, weight: 20 },
        { label: 'Dollar-per-Wh & Warranty Terms', score: 8.9, weight: 20 },
      ],
      quickTelemetryTiles: [
        { icon: 'power', label: 'Usable Capacity', value: '870Wh (1,024Wh)' },
        { icon: 'power', label: 'AC Inverter', value: '1,800W Pure Sine' },
        { icon: 'power', label: 'Solar Input', value: '400W MPPT (60V)' },
        { icon: 'kit', label: 'Carry Weight', value: '24.6 lb · 5-Yr' },
      ],
      buyItIf:
        'You want one versatile 1kWh station capable of running a 12V cooler for ~36 hours, charging off 200W–400W solar, and powering occasional kitchen appliances.',
      skipItIf:
        'You only charge phones and cameras on quick weekend car trips and want a sub-15 lb grab-and-go battery.',
      specs: [
        { label: 'Battery Chemistry & Capacity', value: '1,024Wh LiFePO4 (3,500 cycles to 80%)' },
        { label: 'AC & DC Output', value: '1,800W Pure Sine AC · Regulated 12V/10A · 2× 100W USB-C' },
        { label: 'Solar & Wall Recharge', value: '400W MPPT Solar (11–60V) · 1,200W AC Fast Charge' },
        { label: 'Weight & Warranty', value: '24.6 lb (11.2 kg) · 5-Year Manufacturer Warranty' },
      ],
      pros: [
        'Strongest dollar-per-usable-Wh ratio in our demo tier at $0.59/Wh with 3,500-cycle LiFePO4 cells',
        '400W MPPT input refills 80% of the pack in ~2.5 peak sun hours with dual 200W panels',
        'Regulated 12V/10A DC output avoids inverter standby losses on overnight coolers and CPAPs',
      ],
      cons: [
        '24.6 lb carry weight feels heavy for long walk-in tent sites compared with 500Wh–750Wh packs',
        'AC standby draw still drains the pack if you forget to toggle the AC rail off overnight',
      ],
      whyWeLikeIt:
        'The ApexFlow Demo Core 1000 hits the practical engineering sweet spot for modern portable power: enough usable capacity (870Wh via regulated 12V DC) to carry a 60W cycling load for more than 36 hours without solar, paired with a 400W MPPT controller that recovers a full day of camp usage before noon.',
      editorialParagraphs: [
        'Where many mid-tier stations cut corners on solar voltage ceilings or use unregulated 12V sockets that sag below 11.8V as the battery depletes, the Core 1000 spec sheet holds a steady regulated 12.6V DC rail alongside dual 100W USB-C Power Delivery outputs. That single architectural detail eliminates most premature cooler shutoffs and lets laptops charge without firing up the lossy AC inverter.',
        'At $599.00 ($0.59 per nameplate Watt-Hour, or ~$0.69 per usable Watt-Hour) backed by a 5-year LiFePO4 cycle warranty, it avoids the diminishing returns of 2,000Wh+ wheeled units while dramatically outperforming sub-600Wh packs whenever solar clouds roll in for two days. Pairing it with a single 200W folding panel covers most three-season weekend trips comfortably, and adding a second 200W panel unlocks full 400W MPPT charging when skies open briefly at midday.',
      ],
      verdictType: 'Save.',
      verdictDetail: 'Top all-around 1kWh starter benchmark for balanced usable capacity, 400W MPPT solar, and 5-year warranty.',
      ctas: [
        goaffproCta('https://apexflow-demo.example/products/core-1000', {
          label: 'Check Price at ApexFlow Demo',
          primary: true,
          priceHint: '$599.00',
        }),
      ],
    },
    {
      id: 'demo-northridge-750',
      rank: 2,
      bestForBadge: 'BEST MID-WEIGHT PORTABILITY · 768WH',
      brand: 'NorthRidge Demo',
      name: 'Nomad 750 Compact LiFePO4 Station (768Wh)',
      subtitle:
        'Sub-19 lb mid-size LiFePO4 battery station optimized for solo overlanding, quiet tent CPAP operation, and mobile desk work.',
      imageUrl: '/images/demo/demo-northridge-750.webp',
      imageFit: 'contain',
      photoCredit: 'Starter Demo Studio',
      artworkPreset: 'expedition-backpack',
      specimenCode: 'DEMO-NR750 · 768WH · 1,000W AC',
      sku: 'DEMO-NR750',
      price: 499.0,
      priceDisplay: '$499.00',
      durableOwnershipNote: '$0.65/Wh · 18.2 lb · Quiet 33 dB Fan',
      overallScore: 8.6,
      scoreBreakdown: [
        { label: 'Usable Capacity & Cell Longevity', score: 8.6, weight: 35 },
        { label: 'Inverter Output & Port Architecture', score: 8.5, weight: 25 },
        { label: 'Solar MPPT & Recharge Speed', score: 8.6, weight: 20 },
        { label: 'Dollar-per-Wh & Warranty Terms', score: 8.7, weight: 20 },
      ],
      buyItIf:
        'You prioritize carrying under 19 pounds from trunk to table and run mostly DC loads (coolers, CPAPs, laptops, cameras).',
      skipItIf:
        'You plan to run 1,500W kettles or induction burners—the 1,000W inverter ceiling will trip on high-wattage kitchen gear.',
      specs: [
        { label: 'Battery Chemistry & Capacity', value: '768Wh LiFePO4 (3,000 cycles to 80%)' },
        { label: 'AC & DC Output', value: '1,000W Pure Sine AC · Regulated 12V/10A · 100W USB-C' },
        { label: 'Solar & Wall Recharge', value: '240W MPPT Solar (11–50V) · 800W AC Charge' },
        { label: 'Weight & Warranty', value: '18.2 lb (8.3 kg) · 4-Year Warranty' },
      ],
      pros: [
        '6.4 pounds lighter than 1kWh rivals while still delivering ~653Wh of usable regulated DC energy',
        'Whisper-quiet cooling curve stays under 35 dB during overnight laptop and CPAP operation',
        'Flat top lid doubles cleanly as a staging shelf inside tight SUV trunks',
      ],
      cons: [
        'Costs $0.65/Wh—slightly worse capacity-per-dollar than the $599 Core 1000',
        '240W solar ceiling recharges slower after multi-day cloudy stretches',
      ],
      whyWeLikeIt:
        'The NorthRidge Demo Nomad 750 solves the biggest physical complaint buyers have with 1kWh power stations: carry weight. Shaving over six pounds off the chassis makes moving power between truck bed, picnic table, and home desk effortless without dropping all the way down to cramped 500Wh runtime.',
      editorialParagraphs: [
        'Its 653Wh of usable LiFePO4 energy comfortably supports two nights of DC-powered CPAP therapy (humidifier off) or roughly 27 hours of a moderate 60W cycling load, while the 1,000W pure sine wave inverter handles blenders, camera battery banks, and dual-monitor field offices without thermal throttling. Because the 12V socket stays strictly regulated down to BMS cutoff, sensitive compressor coolers avoid false low-voltage shutdowns overnight.',
        'At $499.00, the Nomad 750 sits just $100 below the Core 1000—making it a deliberate ergonomics pick rather than a raw watt-hour bargain. Choose it when sub-19 lb portability, flat-top trunk stackability, and quiet sub-35 dB acoustic operation matter more than 1,800W kitchen appliance headroom or dual-panel 400W solar recovery.',
      ],
      verdictType: 'Splurge.',
      verdictDetail: 'Best compact mid-weight chassis when sub-19 lb portability beats raw 1,800W AC headroom.',
      ctas: [
        goaffproCta('https://northridge-demo.example/products/nomad-750', {
          label: 'Check Price at NorthRidge Demo',
          primary: true,
          priceHint: '$499.00',
        }),
      ],
    },
    {
      id: 'demo-trailvolt-500',
      rank: 3,
      bestForBadge: 'BUDGET WEEKEND ENTRY · 512WH',
      brand: 'TrailVolt Demo',
      name: 'Mini 500 Entry LiFePO4 Pack (512Wh)',
      subtitle:
        'Sub-$350 starter 512Wh LiFePO4 pack built for phones, Wi-Fi routers, LED camp lighting, and short single-night trips.',
      imageUrl: '/images/demo/demo-trailvolt-500.webp',
      imageFit: 'contain',
      photoCredit: 'Starter Demo Studio',
      artworkPreset: 'expedition-backpack',
      specimenCode: 'DEMO-TV500 · 512WH · 600W AC',
      sku: 'DEMO-TV500',
      price: 329.0,
      priceDisplay: '$329.00',
      durableOwnershipNote: '$0.64/Wh · 12.8 lb · 2-Yr Warranty',
      overallScore: 7.4,
      scoreBreakdown: [
        { label: 'Usable Capacity & Cell Longevity', score: 7.5, weight: 35 },
        { label: 'Inverter Output & Port Architecture', score: 7.2, weight: 25 },
        { label: 'Solar MPPT & Recharge Speed', score: 7.0, weight: 20 },
        { label: 'Dollar-per-Wh & Warranty Terms', score: 7.8, weight: 20 },
      ],
      buyItIf:
        'You need an inexpensive 12.8 lb backup battery strictly for phones, routers, cameras, and LED lighting during short outages.',
      skipItIf:
        'You plan to power a 12V dual-zone fridge for a full summer weekend or plug in any appliance above 600W.',
      specs: [
        { label: 'Battery Chemistry & Capacity', value: '512Wh LiFePO4 (3,000 cycles to 80%)' },
        { label: 'AC & DC Output', value: '600W Pure Sine AC · Regulated 12V/10A · 65W USB-C' },
        { label: 'Solar & Wall Recharge', value: '120W MPPT Solar (11–30V) · 400W AC Charge' },
        { label: 'Weight & Warranty', value: '12.8 lb (5.8 kg) · 2-Year Warranty' },
      ],
      pros: [
        'Lightest 12.8 lb footprint and lowest $329.00 entry sticker in the demo group',
        'Still uses safe LiFePO4 chemistry instead of shorter-lived NCM lithium cells',
      ],
      cons: [
        '435Wh usable capacity runs out in under 19 hours on a warm-weather 60W cycling load',
        '120W solar ceiling and shorter 2-year warranty limit multi-day off-grid expansion',
      ],
      whyWeLikeIt:
        'The TrailVolt Demo Mini 500 keeps LiFePO4 durability accessible at $329.00 and 12.8 pounds, making it a tidy emergency desk backup for Wi-Fi modems, smartphones, and USB-C ultrabooks when a full 1kWh brick is overkill.',
      editorialParagraphs: [
        'However, its engineering limitations surface quickly once buyers step up to continuous motorized or resistive loads. Delivering ~435Wh of usable regulated DC energy alongside a modest 120W solar input ceiling (11–30V Voc) and 600W AC inverter means it runs out in under 19 hours on a warm-weather 60W cycling load and cannot comfortably sustain multi-day refrigeration or camp cooking without daily vehicle alternator charging.',
        'We score it candidly at 7.4/10 (de-compressed below our 8.6–9.1 frontrunners) to demonstrate how honest category rubrics separate narrow entry-level backup batteries from versatile primary recommendations. Keep it strictly for desk routers, camera chargers, and light overnight tents where a 12.8 lb footprint and sub-$350 sticker price are the overriding priorities rather than multi-day solar off-grid autonomy or high-wattage kitchen appliances.',
      ],
      verdictType: 'Skip as primary.',
      verdictDetail: 'Tidy 12.8 lb electronics backup, but too small in usable Wh and solar speed for primary off-grid rigs.',
      ctas: [
        goaffproCta('https://trailvolt-demo.example/products/mini-500', {
          label: 'Check Price at TrailVolt Demo',
          primary: true,
          priceHint: '$329.00',
        }),
      ],
    },
  ],
  competitionSection: {
    heading: 'Why We Excluded Lower-Cycle NCM & Unregulated Packs',
    intro:
      'In addition to the three reference models ranked above, our rubric screens out units that fail basic longevity or electrical safety thresholds.',
    eliminated: [
      {
        name: 'Legacy NCM 1000Wh Packs',
        reason: 'Rated for only 500–800 charge cycles before dropping below 80% capacity—less than a quarter of modern LiFePO4 lifespan.',
      },
      {
        name: 'Modified Sine Wave Inverters',
        reason: 'Non-sinusoidal AC waveforms introduce buzzing and heat stress on variable-speed motors, laptop bricks, and medical electronics.',
      },
      {
        name: 'Unregulated 12V Cigarette Ports',
        reason: 'Output voltage drops alongside battery state of charge, prematurely triggering compressor fridge low-voltage cutoffs at 40% battery left.',
      },
    ],
  },
  ritualTimeline: {
    eyebrow: 'FIELD SETUP CHECKLIST · ZERO-FAILURE DEPLOYMENT',
    heading: '3-Step Pre-Trip Battery & Solar Sizing Routine',
    subtitle: 'Verify load, voltage ceiling, and DC cables before heading off-grid.',
    steps: [
      {
        time: 'STEP 01',
        windowLabel: 'Pre-Charge',
        title: 'Top Off on AC Wall Power 12 Hours Prior',
        instruction: 'Start every trip at 100% state of charge and pre-chill any 12V cooler on wall power so initial pull-down never drains your battery bank.',
      },
      {
        time: 'STEP 02',
        windowLabel: 'DC Priority',
        title: 'Run Regulated 12V DC & USB-C Over AC',
        instruction: 'Leave the 110V AC inverter switched off overnight to eliminate ~15W–20W continuous standby drain.',
      },
      {
        time: 'STEP 03',
        windowLabel: 'Solar Check',
        title: 'Confirm Panel Voc Below Controller Ceiling',
        instruction: 'Check open-circuit voltage with 15% cold-weather margin before connecting series solar arrays.',
      },
    ],
  },
  bottomLine: {
    heading: 'The Bottom Line',
    paragraphs: [
      'Start with the ApexFlow Demo Core 1000 ($599) if you want the cleanest balance of 870Wh usable energy, 400W solar speed, and 5-year cycle life. Step down to the NorthRidge Nomad 750 ($499) only if sub-19 lb carry weight outweighs 1,800W AC headroom.',
      'Once you run the onboarding playbook in `AI_ONBOARDING_PLAYBOOK.md`, delete this demo guide and replace it with your own verified partner cluster.',
    ],
  },
  faqs: [
    {
      question: 'Why does a 1,024Wh LiFePO4 battery deliver roughly 870Wh of usable energy?',
      answer:
        'Battery Management System (BMS) low-voltage reserves and DC-DC regulation losses typically consume ~15% of nameplate Watt-Hours, leaving ~85% usable capacity (~870Wh) via regulated 12V DC output.',
    },
    {
      question: 'How do I calculate the minimum solar panel size for a portable power station?',
      answer:
        'Divide your expected Daily Watt-Hours by (Peak Sun Hours × 0.75) to account for real-world panel heat, flat tilt, and MPPT conversion losses, then round up to the next 100W panel tier.',
    },
    {
      question: 'Should I run a 12V appliance through the AC outlet or the 12V DC port?',
      answer:
        'Always use the regulated 12V DC port whenever your appliance supports DC power. Turning on the 110V AC inverter adds ~12%–18% standby and conversion losses every hour.',
    },
    {
      question: 'Should I keep these demo articles when launching my own site?',
      answer:
        'No. Delete the `demo-*` entries as soon as your first real niche cluster is published so search engines only index your original, verified product reviews.',
    },
  ],
  clusterLinks: {
    compareSlug: 'demo-apex-1000-vs-northridge-750',
    blogSlug: 'demo-lifepo4-usable-capacity-duty-cycle-guide',
    toolSlug: 'demo-unit-cost-roi-calculator',
    reviewSlugs: ['demo-apex-1000-power-station-review'],
  },
};
