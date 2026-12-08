import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';

const PAGE_TITLE = `Privacy Policy & Data Protection | ${siteConfig.name}`;
const PAGE_DESC = `Read the ${siteConfig.name} Privacy Policy covering server logs, browser-scoped campaign attribution, US CCPA/CPRA, and UK/EU GDPR data rights.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/privacy',
});

export default function PrivacyPolicyPage() {
  const jsonLd = buildWebPageJsonLd({
    pageType: 'WebPage',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/privacy',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <header className="editorial-section-bottom-rule max-w-[820px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">LEGAL &amp; DATA GOVERNANCE · EFFECTIVE DEC 2026</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          Privacy Policy
        </h1>
        <p className="sapo-deck mt-4">
          How {siteConfig.name} handles voluntary reader correspondence, browser-scoped campaign attribution, and third-party retail outbound links.
        </p>
      </header>

      <div className="mt-10 max-w-[820px] space-y-10 rich-text">
        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            1. Scope &amp; Data Minimization Principle
          </h2>
          <p>
            {siteConfig.name} operates as a read-only product specification, Certificate of Analysis (COA), and unit-economics publication. You can browse all buying guides, head-to-head comparisons, and clinical mechanism briefs without creating an account, submitting payment details, or enabling invasive cross-site behavioral ad trackers.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            2. Information Collected Directly When You Contact Us
          </h2>
          <p>
            When you voluntarily submit an inquiry through our{' '}
            <Link href="/contact" className="underline hover:text-[var(--color-amber)]">
              Contact &amp; Corrections Desk
            </Link>{' '}
            or subscribe to {siteConfig.newsletterName} (when an active mailing-list endpoint is connected), we receive only the information you enter—such as your name, organization, reply email address, and message contents. We never sell, rent, or broker reader or partner email addresses to third-party data aggregators.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            3. Session Storage, Hosting Logs &amp; Outbound Partner Links
          </h2>
          <p>
            Standard web-hosting infrastructure automatically processes ephemeral HTTP request metadata (IP address, user-agent string, referring URL, and requested route) strictly for content delivery, abuse prevention, and aggregate uptime diagnostics.
          </p>
          <p>
            On production deployments, {siteConfig.name} also runs cookieless, privacy-focused{' '}
            <code className="font-mono-meta text-[14px]">@vercel/analytics</code> to measure aggregate pageviews, referring domains, and device classes. It does not set third-party advertising cookies, store persistent cross-site identifiers, or build behavioral user profiles.
          </p>
          <p>
            If you arrive on {siteConfig.name} via a paid search campaign carrying an advertising click identifier (such as <code className="font-mono-meta text-[14px]">gclid</code>, <code className="font-mono-meta text-[14px]">wbraid</code>, <code className="font-mono-meta text-[14px]">gbraid</code>, or <code className="font-mono-meta text-[14px]">msclkid</code>), our page script stores that campaign token solely inside your own browser&apos;s temporary <code className="font-mono-meta text-[14px]">sessionStorage</code> (<code className="font-mono-meta text-[14px]">ff_affiliate_click_attribution_v1</code>) for the duration of your browser tab session. On outbound links to active approved retail partners, that session token may be appended as a <code className="font-mono-meta text-[14px]">sub_id</code> query parameter so aggregate campaign conversions can be reconciled without transmitting personal identity. Closing your browser tab clears <code className="font-mono-meta text-[14px]">sessionStorage</code> automatically.
          </p>
          <p>
            Once you click through an external retail button (all marked <code className="font-mono-meta text-[14px]">rel=&quot;sponsored noopener&quot;</code> with <code className="font-mono-meta text-[14px]">referrerPolicy=&quot;strict-origin-when-cross-origin&quot;</code>), the destination merchant&apos;s own privacy policy and checkout cookies govern your session on their domain.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            4. US State Privacy Rights (CCPA / CPRA &amp; Applicable State Laws)
          </h2>
          <p>
            Residents of California, Virginia, Colorado, Connecticut, Texas, and other jurisdictions with consumer privacy statutes have the right to request disclosure of personal information we hold about them, request deletion of voluntary correspondence or newsletter records, and confirm that we do not sell or share personal information for cross-context behavioral advertising.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            5. UK &amp; European Economic Area Rights (UK GDPR &amp; EU GDPR)
          </h2>
          <p>
            For visitors located in the United Kingdom or European Economic Area (EEA), {siteConfig.name} processes personal data strictly under Article 6 lawful bases: your explicit consent when you voluntarily subscribe to {siteConfig.newsletterName} or email our desk, and our legitimate interests in maintaining secure, abuse-resistant edge web hosting and aggregate uptime diagnostics. We do not conduct automated profiling or cross-site behavioral ad targeting.
          </p>
          <p>
            Under the UK GDPR and EU GDPR, you have the right to request access to, rectification of, or erasure of personal data we hold about you, as well as the right to restrict or object to processing, request data portability, and withdraw consent for newsletter updates at any time. Voluntary inquiries and infrastructure logs are processed via US-based hosting and email infrastructure under standard data-protection safeguards. You also retain the right to lodge a complaint with your local EEA Data Protection Authority or the UK Information Commissioner&apos;s Office (ICO).
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            6. Privacy &amp; Data Deletion Requests
          </h2>
          <p>
            To exercise access or deletion rights—or ask any question about our technical data practices—email our editorial governance desk at{' '}
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="font-mono-meta underline hover:text-[var(--color-amber)]"
            >
              {siteConfig.contactEmail}
            </a>
            . Verified requests are processed within 15 business days.
          </p>
        </section>
      </div>
    </div>
  );
}
