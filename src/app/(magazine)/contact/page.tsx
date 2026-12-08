import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { ContactDeskForm } from '@/components/layout/ContactDeskForm';

const PAGE_TITLE = `Contact Partnerships, COA & Audit Desks | ${siteConfig.name}`;
const PAGE_DESC = `Contact ${siteConfig.name} for B2B affiliate partnerships (GoAffPro, Levanta, Impact), third-party COA PDF submissions, and verified pricing updates.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/contact',
});

export default function ContactPage() {
  const jsonLd = buildWebPageJsonLd({
    pageType: 'ContactPage',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/contact',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <header className="editorial-section-bottom-rule max-w-[760px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">PARTNERSHIP &amp; AUDIT COMMUNICATIONS</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          Contact {siteConfig.name}
        </h1>
        <p className="sapo-deck mt-4">
          Direct routing for B2B affiliate partnerships, third-party COA documentation, and verified pricing or specification updates.
        </p>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-6">
          <div className="editorial-card bg-[var(--bg-surface)] p-6">
            <p className="eyebrow mb-2">DIRECT DESK EMAILS</p>
            <ul className="space-y-3 text-[14px]">
              <li>
                <span className="font-mono-meta block text-[11px] uppercase text-[var(--color-muted)]">
                  B2B Affiliate &amp; Brand Partnerships
                </span>
                <a
                  href={`mailto:${siteConfig.partnershipsEmail}`}
                  className="font-medium underline hover:text-[var(--color-amber)]"
                >
                  {siteConfig.partnershipsEmail}
                </a>
              </li>
              <li>
                <span className="font-mono-meta block text-[11px] uppercase text-[var(--color-muted)]">
                  COA Submissions &amp; Price Corrections
                </span>
                <a
                  href={`mailto:${siteConfig.correctionsEmail}`}
                  className="font-medium underline hover:text-[var(--color-amber)]"
                >
                  {siteConfig.correctionsEmail}
                </a>
              </li>
              <li>
                <span className="font-mono-meta block text-[11px] uppercase text-[var(--color-muted)]">
                  Editorial &amp; Reader Desk
                </span>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="font-medium underline hover:text-[var(--color-amber)]"
                >
                  {siteConfig.contactEmail}
                </a>
              </li>
            </ul>
          </div>

          <div className="editorial-callout bg-[var(--bg-surface)] p-6 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
            <p className="font-mono-meta mb-2 text-[11px] font-bold uppercase text-[var(--color-ink)]">
              PUBLISHER CORRESPONDENCE &amp; SLA
            </p>
            <p>{siteConfig.testingDeskAddress}</p>
            <p className="mt-2">
              {siteConfig.name} is an independent digital specification publication. Formal pricing updates, COA batch documents, and legal or privacy inquiries are logged within 48 business hours. Review our{' '}
              <Link href="/affiliate-disclosure" className="underline text-[var(--color-ink)] hover:text-[var(--color-amber)]">
                Affiliate Disclosure
              </Link>
              ,{' '}
              <Link href="/privacy" className="underline text-[var(--color-ink)] hover:text-[var(--color-amber)]">
                Privacy Policy
              </Link>
              , and{' '}
              <Link href="/terms" className="underline text-[var(--color-ink)] hover:text-[var(--color-amber)]">
                Terms of Use
              </Link>
              .
            </p>
          </div>
        </div>

        <ContactDeskForm />
      </div>
    </div>
  );
}
