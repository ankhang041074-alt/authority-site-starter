import type { AuthorProfile } from '@/types/editorial';

/**
 * HONEST INSTITUTIONAL AUDIT DESKS (VerifiedSupplementData / Consumer-Spec Standard):
 * Zero fabricated MD/PhD/FAAD personas. Every guide is authored and cross-checked by
 * transparent institutional audit desks anchored to public regulatory monographs,
 * ISO/IEC 17025 COA disclosures, NCBI PubMed primary citations, and verifiable unit math.
 */
export const authors: AuthorProfile[] = [
  {
    slug: 'formulation-coa-audit-desk',
    entityType: 'Organization',
    name: 'Formulation & COA Audit Desk',
    initials: 'FC',
    role: 'Supplement Potency, Heavy-Metal COA & Pet Nutrition Research Desk',
    credentials:
      'USP <232>/<2232> Impurity Benchmarks · Supplement Facts & AAFCO Guaranteed Analysis',
    shortBio:
      'Formulation desk auditing heavy-metal Certificates of Analysis, elemental mineral weights, AAFCO dog/cat guaranteed analyses, excipients, and real serving math.',
    fullBio: [
      'The Formulation & COA Audit Desk evaluates marine sea moss gels, purified humic resins, chelated minerals, electrolyte mixes, and starch-free pet diets against public USP <232>/<2232> elemental impurity limits, NSF registries, and AAFCO guaranteed analyses.',
      'Rather than repeating front-of-label claims, our desk separates compound weight from elemental milligrams, checks dry-matter protein and starch ratios on dog and cat foods, and flags brands that withhold current-year lab certificates.',
    ],
    education: [
      'USP <232> / <2232> Elemental Contaminants in Dietary Supplements Framework',
      'AAFCO Dog & Cat Food Nutrient Profiles & Dry-Matter Carbohydrate Modeling',
      'NIH Office of Dietary Supplements (ODS) Tolerable Upper Intake Level (UL) Modeling',
    ],
    specialties: [
      'Published ICP-MS Heavy-Metal & Microbial COA Screening',
      'Elemental vs. Compound Weight Supplement Facts Audits',
      'Starch-Free & High-Protein Pet Nutrition Label Analysis',
      'Multi-Pack & Subscription Cost-per-Serving Math',
    ],
    conflictOfInterestPolicy:
      'Holds zero equity, formulation retainers, or paid ranking agreements with any supplement, marine botanical, or beverage brand evaluated.',
    verificationLinks: [
      { label: 'NIH Office of Dietary Supplements', url: 'https://ods.od.nih.gov/' },
      { label: 'NCBI PubMed Literature Index', url: 'https://pubmed.ncbi.nlm.nih.gov/' },
    ],
  },
  {
    slug: 'dermal-photobiology-desk',
    entityType: 'Organization',
    name: 'Dermal Formulation & UV Filter Desk',
    initials: 'DF',
    role: 'Skincare INCI, UV Filter Photostability & Cost-per-Milliliter Desk',
    credentials:
      'FDA OTC Sunscreen Monograph Analysis · Active ZnO Concentration & Sensitizer Screening',
    shortBio:
      'Dermal specification desk analyzing inorganic vs. hybrid UV filter decks, squalane/ester dispersion vehicles, allergen-free INCI lists, and real cost per 2 ml application.',
    fullBio: [
      'The Dermal Formulation & UV Filter Desk audits mineral and hybrid sunscreens using FDA Over-the-Counter (OTC) sunscreen monograph disclosures, published PA++++ UVA protection ratings, and full INCI ingredient decks.',
      'Because UV protection fails in daily life when small 30 ml bottles encourage under-application, every skincare guide normalizes retail price to the standard 2.0 ml facial-and-neck clinical application volume.',
    ],
    education: [
      'US FDA 21 CFR Part 352 OTC Sunscreen Drug Products Monograph Standards',
      'ISO 24443 / Persistent Pigment Darkening (PPD & PA++++) UVA Disclosure Verification',
      'Contact Allergen, Essential Oil & Fragrance-Free INCI Deck Screening',
    ],
    specialties: [
      'Non-Nano Zinc Oxide vs. Hybrid Filter Architecture',
      'Iron-Oxide Visible Light (HEV) & Cast-Neutralizing Undertones',
      'Emollient Ester & Niacinamide Co-Active Verification',
      'Normalized Cost per 2.0 ml Clinical Application',
    ],
    conflictOfInterestPolicy:
      'Operates under strict editorial separation from retail affiliate links; brands cannot purchase inclusion, score adjustments, or copy review.',
    verificationLinks: [
      { label: 'FDA Sunscreen Regulatory Index', url: 'https://www.fda.gov/drugs/understanding-over-counter-medicines/sunscreen-how-help-protect-your-skin-sun' },
      { label: 'PubMed Dermatology Archive', url: 'https://pubmed.ncbi.nlm.nih.gov/' },
    ],
  },
  {
    slug: 'hardware-specification-desk',
    entityType: 'Organization',
    name: 'Hardware Specification Desk',
    initials: 'HS',
    role: 'Automotive Tech, Tankless RO, 12V Field Gear, Connected Home, UK Fixtures & Rotorcraft Desk',
    credentials:
      'OEM Fitment, NSF/ANSI 53 & 58 RO & 12V Power Audits · BS 7671 IP44 / UKCA & FCC Specs · 1–5 Yr Warranty Math',
    shortBio:
      'Hardware desk auditing CarPlay AI boxes, NSF/ANSI 53 & 58 tankless reverse osmosis systems, 12V dual-zone compressor fridges, UK IP44 LED bathroom mirrors, 2.4 GHz Wi-Fi touch lamps, GPS rotorcraft, and low-EMF saunas.',
    fullBio: [
      'The Hardware Specification Desk evaluates durable consumer gear by checking verifiable engineering specs before you buy: wired CarPlay and BMW iDrive compatibility, NSF/ANSI 53 & 58 tankless reverse osmosis filtration and 5-year cartridge economics, 12V/24V compressor watt-hour draw, BS 7671 Zone 2 IP44 bathroom wiring rules, 2.4 GHz Wi-Fi onboarding, M10 GNSS flight controllers, and published zero-distance EMF sheets.',
      'For high-ticket durable goods where serving math does not apply, our desk compares landed net prices after verified codes, regional delivery exclusions, return restocking fees, spare-parts availability, and multi-year warranty coverage.',
    ],
    education: [
      'Automotive OEM CarPlay / iDrive Compatibility & 12V Portable Compressor Power Modeling',
      'UK BS 7671 Section 701 Bathroom Zones (IP44 / UKCA) & FCC Part 15 Residential Compliance',
      'M10 GNSS Rotorcraft Avionics, RoHS Polymer Safety & Published 0 cm EMF Auditing',
    ],
    specialties: [
      'CarPlay AI Box & Head-Unit Fitment Verification',
      '12V Dual-Zone Portable Fridge Power & Battery Sizing',
      'NSF/ANSI 53 & 58 Tankless Reverse Osmosis Filtration, UK IP44 LED Mirrors, Smart Home Wi-Fi & Low-EMF Saunas',
      'GPS Rotorcraft Telemetry, Multi-Year Warranties & Landed Ownership Cost',
    ],
    conflictOfInterestPolicy:
      'Evaluates published manufacturer specifications and verified retail configurations independently; holds zero consulting or industrial design contracts with hardware brands.',
    verificationLinks: [
      { label: 'FCC Equipment Authorization Database', url: 'https://www.fcc.gov/oet/ea/fccid' },
      { label: 'FAA TRUST Recreational UAS Rules', url: 'https://www.faa.gov/uas/recreational_flyers' },
    ],
  },
  {
    slug: 'unit-economics-evidence-desk',
    entityType: 'Organization',
    name: 'Unit Economics & Clinical Literature Desk',
    initials: 'UE',
    role: 'PubMed Primary Literature Grading & Cost-per-Dose Verification Desk',
    credentials:
      'NCBI PubMed Primary Citation Verification · Bundle & Subscription Unit-Cost Modeling',
    shortBio:
      'Secondary verification desk cross-checking every PubMed PMID, journal title, sample size, and study limitation alongside direct multi-pack and subscription unit pricing.',
    fullBio: [
      'The Unit Economics & Clinical Literature Desk serves as the secondary review gate across all guides, head-to-head comparisons, and mechanism explainers—verifying that every cited PubMed ID resolves to its exact peer-reviewed title, publication year, and study design.',
      'In parallel, the desk audits container net weights, serving counts, and direct bundle tiers so every leaderboard reflects accurate, apples-to-apples cost per effective daily ritual.',
    ],
    education: [
      'NCBI PubMed / MEDLINE Primary Trial & Systematic Review Citation Verification',
      'Preclinical vs. Human Randomized Controlled Trial (RCT) Limitation Grading',
      'Standardized Retail, Bundle & Subscription Unit-Cost Accounting',
    ],
    specialties: [
      'PMID & Journal Metadata Verification',
      'Study Sample-Size & Industry-Funding Disclosure',
      'Normalized Cost-per-Dose & 30-Day Spend Auditing',
      'Timestamped Public Price & Formula Corrections',
    ],
    conflictOfInterestPolicy:
      'Maintains final sign-off authority to flag study limitations, reject unverified coupon claims, and log public pricing corrections.',
    verificationLinks: [
      { label: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/' },
      { label: 'ClinicalTrials.gov Registry', url: 'https://clinicaltrials.gov/' },
    ],
  },
];
