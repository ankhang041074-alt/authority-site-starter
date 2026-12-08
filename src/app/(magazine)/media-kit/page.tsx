import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';

const PAGE_TITLE = `B2B Media Kit & Brand-Safety Charter | ${siteConfig.name}`;
const PAGE_DESC =
  'Commercial search architecture, brand-safe affiliate charter (GoAffPro, Levanta, Impact, Awin), clean sub-ID attribution & 12-month audit calendar.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/media-kit',
});

export default function MediaKitPage() {
  const { architectureSnapshot, partnerStandards, editorialCalendar } =
    siteConfig.mediaKit;
  const jsonLd = buildWebPageJsonLd({
    pageType: 'WebPage',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/media-kit',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Media Kit', path: '/media-kit' },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <header className="editorial-section-bottom-rule max-w-[840px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">B2B COMMERCE PARTNERSHIPS &amp; PUBLISHER CHARTER</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          Publisher Profile, Brand-Safety Charter &amp; 2026 Calendar
        </h1>
        <p className="sapo-deck mt-4">
          High-intent commercial search clusters built on published COA verification, accurate specification matrices, and clean affiliate attribution—without inflated traffic claims or coupon scraping.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <Link
            href="/contact"
            className="btn-editorial-amber btn-buy-cta w-full sm:w-auto"
          >
            Coordinate Affiliate Onboarding →
          </Link>
          <Link
            href="/editorial-standards"
            className="btn-editorial-secondary w-full sm:w-auto"
          >
            Review Editorial &amp; COA Firewall →
          </Link>
        </div>
      </header>

      {/* Structural Commercial Capabilities (Zero Fabricated Vanity Numbers) */}
      <section
        aria-labelledby="audience-snapshot-heading"
        className="border-b border-[var(--color-border)] py-12"
      >
        <p className="eyebrow mb-2">PUBLISHER ARCHITECTURE</p>
        <h2
          id="audience-snapshot-heading"
          className="font-heading mb-7 text-[28px] font-bold text-[var(--color-ink)] sm:text-[32px]"
        >
          High-Intent Commercial Search &amp; Clean Attribution Standards
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {architectureSnapshot.map((stat) => (
            <div
              key={stat.label}
              className="editorial-card bg-[var(--bg-surface)] p-6"
            >
              <p className="font-heading text-[34px] font-bold leading-none text-[var(--color-amber)]">
                {stat.metric}
              </p>
              <p className="font-mono-meta mt-3 text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]">
                {stat.label}
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--color-muted)]">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {partnerStandards.map((item) => (
            <div
              key={item.label}
              className="editorial-card bg-[var(--bg-surface)] p-5"
            >
              <p className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-amber)]">
                {item.label}
              </p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--color-ink)]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Affiliate & Clean Attribution Infrastructure */}
      <section className="border-b border-[var(--color-border)] py-12">
        <p className="eyebrow mb-2">COMMERCE &amp; ATTRIBUTION INFRASTRUCTURE</p>
        <h2 className="font-heading mb-4 text-[26px] font-bold text-[var(--color-ink)] sm:text-[30px]">
          Native GoAffPro, Levanta, Impact &amp; Direct Brand Integration
        </h2>
        <div className="max-w-[780px] space-y-4 text-[16px] leading-relaxed text-[var(--color-hero-sub)]">
          <p>
            Our commerce desk integrates cleanly with <strong>GoAffPro</strong>, <strong>Levanta</strong>, <strong>Impact.com</strong>, <strong>Awin</strong>, <strong>Rakuten</strong>, and <strong>PartnerStack</strong>. Every outbound merchant button carries strict FTC <code className="font-mono-meta text-[13px]">rel=&quot;sponsored noopener&quot;</code> and <code className="font-mono-meta text-[13px]">referrerPolicy=&quot;strict-origin-when-cross-origin&quot;</code> markup so brand managers retain full referring-domain visibility alongside clean <code className="font-mono-meta text-[13px]">sub_id</code> campaign reporting on active approved partner links.
          </p>
          <p>
            <strong>Brand-Safety Guarantee for Affiliate Managers:</strong> We never run unauthorized trademark-plus-coupon hijack ads, never display unverified promo codes, and never deploy browser extension cookie-stuffing scripts. We focus strictly on category, head-to-head comparison, and specification-intent buyers.
          </p>
        </div>
      </section>

      {/* 12-Month Editorial Calendar */}
      <section aria-labelledby="calendar-heading" className="pt-12">
        <div className="mb-6">
          <p className="eyebrow mb-2">12-MONTH EDITORIAL CALENDAR</p>
          <h2
            id="calendar-heading"
            className="font-heading text-[28px] font-bold text-[var(--color-ink)] sm:text-[32px]"
          >
            Annual Specification Audit &amp; Category Update Schedule
          </h2>
          <p className="mt-2 text-[15px] text-[var(--color-muted)]">
            Brands wishing to submit current-year ISO/IEC 17025 COAs, technical spec sheets, or verified partner terms for upcoming audits can contact{' '}
            <a
              href={`mailto:${siteConfig.partnershipsEmail}`}
              className="underline text-[var(--color-ink)] hover:text-[var(--color-amber)]"
            >
              {siteConfig.partnershipsEmail}
            </a>{' '}
            or route directly via our <Link href="/contact" className="underline text-[var(--color-ink)] hover:text-[var(--color-amber)]">Partnerships Desk</Link>.
          </p>
        </div>

        <p className="table-swipe-hint font-mono-meta mb-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)] md:hidden">
          ← Swipe to view full schedule →
        </p>

        <div className="editorial-table-wrap editorial-card bg-[var(--bg-surface)]">
          <table className="editorial-sticky-table w-full min-w-[480px] text-left text-[14px] md:min-w-0">
            <thead>
              <tr className="editorial-thead-row font-mono-meta bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.1em]">
                <th className="sticky-col-head border-r border-[var(--color-border)] bg-[var(--bg-canvas)] p-4">
                  Month
                </th>
                <th className="p-4">Pillar</th>
                <th className="border-l border-[var(--color-border)] p-4">
                  Audit &amp; Buying Guide Focus
                </th>
              </tr>
            </thead>
            <tbody>
              {editorialCalendar.map((row) => (
                <tr key={row.month} className="bg-[var(--bg-surface)]">
                  <td className="sticky-col-cell font-mono-meta whitespace-nowrap border-r border-[var(--color-border)] bg-[var(--bg-surface)] p-4 text-[12px] font-bold uppercase text-[var(--color-ink)]">
                    {row.month}
                  </td>
                  <td className="whitespace-nowrap p-4">
                    <span className="eyebrow !text-[10px]">{row.pillar}</span>
                  </td>
                  <td className="border-l border-[var(--color-border)] p-4 text-[var(--color-hero-sub)]">
                    {row.theme}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
