import type { Metadata } from 'next';
import { siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';

const PAGE_TITLE = `Editorial Standards, COA & Spec Firewall | ${siteConfig.name}`;
const PAGE_DESC =
  'Our publishing charter: published heavy-metal COA screening, specification verification, strict affiliate firewall, PubMed grading & public updates.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/editorial-standards',
});

const standardsModules = [
  {
    code: '01 · SPECIFICATION & CATALOG VERIFICATION',
    title: 'Direct Retail Catalog, Net-Weight & Bundle Auditing',
    body: 'Every SKU is audited directly against current manufacturer specification sheets, Supplement/Drug Facts panels, container net weights, and live direct-to-consumer bundle tiers so unit-cost calculations reflect real checkout math.',
  },
  {
    code: '02 · COA & CONTAMINANT SCREENING',
    title: 'Published Heavy-Metal, NSF & Monographic Verification',
    body: 'Marine botanicals, chelated minerals, and hydration powders are evaluated against published ISO/IEC 17025 heavy-metal panels (Pb, As, Cd, Hg), NSF Certified for Sport / Informed-Sport registries, and USP <232>/<2232> impurity benchmarks.',
  },
  {
    code: '03 · COMMERCIAL & AFFILIATE FIREWALL',
    title: 'Strict Separation Between Rankings and Commission Rates',
    body: 'Audit desks evaluate formulation transparency, engineering specs, and unit economics independently of affiliate commission percentages. Unverified coupon codes and placeholder marketplace links are strictly prohibited.',
  },
  {
    code: '04 · PRIMARY LITERATURE GRADING',
    title: 'Verified NCBI PubMed Citations & Explicit Limitations',
    body: 'Every clinical study card cites an exact, verifiable PubMed ID (PMID), journal title, and publication year—accompanied by explicit disclosures of sample size, preclinical vs. human RCT design, and industry funding caveats.',
  },
  {
    code: '05 · ACCOUNTABILITY & PUBLIC CORRECTIONS',
    title: 'Timestamped Price, Bundle & Formula Updates',
    body: 'Brands reformulate, adjust serving sizes, and revise MSRP or multi-pack discounts. Whenever we update a price calculation or specification note, we log a visible timestamped update notice.',
  },
  {
    code: '06 · INSTITUTIONAL TRANSPARENCY',
    title: 'Honest Audit Desk Attribution (Zero Fictional Personas)',
    body: 'We attribute research honestly to specialized institutional audit desks anchored to public regulatory standards and primary literature rather than inventing fictional medical personas.',
  },
];

export default function EditorialStandardsPage() {
  const jsonLd = buildWebPageJsonLd({
    pageType: 'WebPage',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/editorial-standards',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Editorial Standards', path: '/editorial-standards' },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <header className="editorial-section-bottom-rule max-w-[820px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">PUBLISHING PRINCIPLES &amp; AUDIT PROTOCOL</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          Editorial Standards &amp; COA Firewall
        </h1>
        <p className="sapo-deck mt-4">
          How {siteConfig.name} maintains data accuracy, citation integrity, and brand-safe commercial transparency across wellness and technical gear categories.
        </p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {standardsModules.map((mod) => (
          <section
            key={mod.code}
            className="editorial-card bg-[var(--bg-surface)] p-7"
          >
            <p className="eyebrow mb-2">{mod.code}</p>
            <h2 className="font-heading text-[22px] font-semibold leading-snug text-[var(--color-ink)]">
              {mod.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
              {mod.body}
            </p>
          </section>
        ))}
      </div>

      <section className="editorial-callout mt-12 bg-[var(--bg-surface)] p-7">
        <p className="eyebrow mb-2">REPORT A FORMULA CHANGE OR SUBMIT A COA</p>
        <p className="text-[16px] leading-relaxed text-[var(--color-ink)]">
          Have an updated Supplement Facts panel, current-year ISO-17025 COA PDF, or MSRP update? Email our verification desk directly at{' '}
          <a
            href={`mailto:${siteConfig.correctionsEmail}`}
            className="font-mono-meta underline hover:text-[var(--color-amber)]"
          >
            {siteConfig.correctionsEmail}
          </a>
          . Verified updates are reviewed within 48 business hours.
        </p>
      </section>
    </div>
  );
}
