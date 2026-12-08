import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';

const PAGE_TITLE = `FTC Affiliate Disclosure & Partner Policy | ${siteConfig.name}`;
const PAGE_DESC = `How ${siteConfig.name} funds independent COA and specification audits through FTC-disclosed retail commissions while keeping rankings 100% unpaid.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/affiliate-disclosure',
});

export default function AffiliateDisclosurePage() {
  const jsonLd = buildWebPageJsonLd({
    pageType: 'WebPage',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/affiliate-disclosure',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Affiliate Disclosure', path: '/affiliate-disclosure' },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <header className="editorial-section-bottom-rule max-w-[820px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">FTC 16 CFR PART 255 COMPLIANCE · COMMERCIAL TRANSPARENCY</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          Affiliate &amp; Commercial Disclosure
        </h1>
        <p className="sapo-deck mt-4">
          Clear disclosure of how {siteConfig.name} earns reader-supported referral commissions—and why commercial partnerships never dictate rank order or audit scores.
        </p>
      </header>

      <div className="mt-10 max-w-[820px] space-y-10 rich-text">
        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            1. How Reader-Supported Referral Links Work
          </h2>
          <p>
            In compliance with the US Federal Trade Commission (FTC) Guides Concerning the Use of Endorsements and Testimonials in Advertising (16 CFR Part 255), {siteConfig.name} discloses that certain outbound retail buttons on our buying guides and comparison pages may carry affiliate referral links when an active merchant partnership is in place.
          </p>
          <p>
            If you click through an active partner button (such as a GoAffPro, Levanta, Impact, Awin, or direct brand program link) and complete a qualifying purchase, {siteConfig.name} may receive a referral commission from the merchant at <strong>zero extra cost to you</strong>. The retail or subscription price you pay in the merchant&apos;s cart is identical whether you arrive via our link or type the store URL directly.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            2. Unpartnered Contenders &amp; Strict Editorial Firewall
          </h2>
          <p>
            Unlike pay-for-play directories that exclude brands without high-commission affiliate programs, our audit desks rank products strictly on verifiable label stoichiometry, public heavy-metal/contaminant COA access, technical hardware specifications, warranty terms, and normalized cost per dose.
          </p>
          <p>
            Whenever an unpartnered brand wins `#1` or earns a ranked spot in our comparisons, we include it on equal footing and link directly to its clean canonical retail product page without placeholder tracking tags. Brands cannot purchase `#1` badges, buy inclusion in a guide, suppress flaws/trade-offs, or review copy prior to publication.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            3. Coupon &amp; Link Markup Standards
          </h2>
          <p>
            Every commercial outbound button on {siteConfig.name} uses clear non-volatile action labels (<em>Check Price at [Brand]</em>) alongside <code className="font-mono-meta text-[14px]">rel=&quot;sponsored noopener&quot;</code> markup. Promotional discount codes are displayed only when directly issued and verified as active—never scraped from unverified coupon aggregators.
          </p>
          <p>
            For full details on our scoring weights and primary literature verification, visit our{' '}
            <Link href="/editorial-standards" className="underline hover:text-[var(--color-amber)]">
              Editorial &amp; COA Standards
            </Link>{' '}
            or contact our partnerships desk at{' '}
            <a
              href={`mailto:${siteConfig.partnershipsEmail}`}
              className="font-mono-meta underline hover:text-[var(--color-amber)]"
            >
              {siteConfig.partnershipsEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
