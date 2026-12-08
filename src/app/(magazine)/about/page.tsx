import type { Metadata } from 'next';
import Link from 'next/link';
import { authors, siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';

const PAGE_TITLE = `About Our Specification & COA Audit Desks | ${siteConfig.name}`;
const PAGE_DESC = `How ${siteConfig.name} evaluates published heavy-metal COAs, INCI & composite hardware specs, primary PubMed trials, and cost per daily dose.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/about',
});

export default function AboutPage() {
  const jsonLd = buildWebPageJsonLd({
    pageType: 'AboutPage',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/about',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <div className="editorial-section-bottom-rule max-w-[820px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">{siteConfig.mastheadOriginLine.toUpperCase()}</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          Commercial guides grounded in published COAs &amp; unit math.
        </h1>
        <p className="sapo-deck mt-5">
          {siteConfig.name} exists because high-intent shoppers deserve to see heavy-metal COA disclosures, true elemental or composite material specs, and normalized cost per dose before clicking checkout.
        </p>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="rich-text">
          <p className="drop-cap">
            Research any daily supplement, mineral sunscreen, infrared blanket, 12V dual-zone portable fridge, or tankless reverse osmosis system online and you quickly run into two broken extremes: generic SEO roundups that copy-paste front-of-box claims without checking serving weights, or influencer sponsorships that ignore heavy-metal panels and cheaper multi-pack alternatives.
          </p>
          <p>
            We structured {siteConfig.name} around four specialized institutional audit desks—covering Formulation &amp; COA Screening, Dermal UV Monographs, Technical Hardware Specifications, and Unit-Economics &amp; PubMed Verification. Every consumable guide normalizes sticker price into real cost per clinical serving; every durable hardware guide evaluates empty weight, polymer safety, and multi-year warranty value.
          </p>
          <p>
            When you purchase through a retail button on our pages, we may earn a standard affiliate referral commission from active retail partners at no extra cost to you. Unpartnered comparison contenders link directly to clean manufacturer storefronts. Brands never preview editorial copy, never buy ranking positions, and never appear with unverified discount codes.
          </p>
          <p>
            <strong>Publisher &amp; Editorial Desk Structure:</strong> {siteConfig.name} operates as an independent digital consumer-specification publication. Our research desks compile evaluations strictly from public regulatory filings, third-party ISO/IEC 17025 and NSF batch registries, peer-reviewed NCBI PubMed literature, and verified direct-store cart math—not clinical medical practice or compensated brand endorsements. Direct editorial correspondence and formal corrections are routed via{' '}
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="underline hover:text-[var(--color-amber)]"
            >
              {siteConfig.contactEmail}
            </a>{' '}
            and our{' '}
            <Link href="/contact" className="underline hover:text-[var(--color-amber)]">
              Contact &amp; Corrections Desk
            </Link>
            .
          </p>
        </div>

        <aside className="space-y-5">
          <div className="editorial-card bg-[var(--bg-surface)] p-6">
            <p className="eyebrow mb-3">THREE NON-NEGOTIABLE RULES</p>
            <ul className="space-y-4 text-[15px] leading-relaxed">
              <li className="border-l-2 border-[var(--color-amber)] pl-3.5">
                <strong>No Contaminant Screening, No #1 Rank:</strong> Ingestible marine and mineral contenders must document USA cGMP, NSF, or ISO-17025 contaminant testing—with public lot portals weighted above on-request COAs.
              </li>
              <li className="border-l-2 border-[var(--color-amber)] pl-3.5">
                <strong>Unit-Cost Transparency:</strong> Every consumable guide exposes cost per clinical dose alongside 30-day spend and multi-pack bundle tiers.
              </li>
              <li className="border-l-2 border-[var(--color-amber)] pl-3.5">
                <strong>Timestamped Corrections:</strong> MSRP changes, formula updates, and specification revisions are logged publicly on affected pages.
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
            <Link
              href="/editorial-standards"
              className="btn-editorial-amber btn-buy-cta w-full sm:w-auto"
            >
              Read Audit Charter →
            </Link>
            <Link
              href="/media-kit"
              className="btn-editorial-secondary w-full sm:w-auto"
            >
              View B2B Media Kit →
            </Link>
          </div>
        </aside>
      </div>

      {/* Institutional Audit Desks */}
      <section className="editorial-section-rule mt-16 border-t border-[var(--color-border)] pt-10">
        <p className="eyebrow mb-2">SPECIALIZED RESEARCH &amp; AUDIT DESKS</p>
        <h2 className="font-heading mb-8 text-[30px] font-bold text-[var(--color-ink)] sm:text-[34px]">
          Institutional Desks Behind Every Dispatch
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          {authors.map((person) => (
            <Link
              key={person.slug}
              href={`/author/${person.slug}`}
              className="cluster-nav-card editorial-card group flex items-start gap-5 bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--color-ink)]"
            >
              <div className="author-avatar-chip font-heading flex h-16 w-16 shrink-0 items-center justify-center border border-[var(--color-border)] bg-[var(--bg-canvas)] text-[22px] font-medium text-[var(--color-ink)]">
                {person.initials}
              </div>
              <div>
                <p className="eyebrow !text-[10px]">
                  {person.role}
                </p>
                <h3 className="font-heading mt-1 text-[22px] font-medium text-[var(--color-ink)] group-hover:text-[var(--color-amber)]">
                  {person.name}
                </h3>
                <p className="mt-1 text-[12px] text-[var(--color-muted)]">
                  {person.credentials}
                </p>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
                  {person.shortBio}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
