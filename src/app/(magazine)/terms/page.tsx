import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';

const PAGE_TITLE = `Terms of Use & Editorial Disclaimers | ${siteConfig.name}`;
const PAGE_DESC = `Review the ${siteConfig.name} Terms of Use, educational health and hardware notices, retail pricing disclaimers, and intellectual property policies.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/terms',
});

export default function TermsOfUsePage() {
  const jsonLd = buildWebPageJsonLd({
    pageType: 'WebPage',
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/terms',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms of Use', path: '/terms' },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <header className="editorial-section-bottom-rule max-w-[820px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">PUBLISHING TERMS &amp; DISCLAIMERS · EFFECTIVE DEC 2026</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          Terms of Use
        </h1>
        <p className="sapo-deck mt-4">
          Conditions governing your use of {siteConfig.name}, including medical and hardware safety notices, dynamic third-party retail pricing, and copyright terms.
        </p>
      </header>

      <div className="mt-10 max-w-[820px] space-y-10 rich-text">
        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            1. Informational Purpose &amp; No Medical Advice
          </h2>
          <p>
            All content published on {siteConfig.name}—including Supplement Facts audits, Certificate of Analysis (COA) summaries, dermatological INCI evaluations, thermal exposure guides, biomechanical load analyses, and PubMed study summaries—is provided strictly for general informational and educational comparison purposes.
          </p>
          <p>
            Nothing on this site constitutes medical advice, clinical diagnosis, prescription recommendation, or a physician-patient relationship. Statements regarding dietary supplements have not been evaluated by the US Food and Drug Administration (FDA) and are not intended to diagnose, treat, cure, or prevent any disease. Always consult a licensed physician or qualified healthcare professional before starting any supplement, marine botanical, high-sodium hydration protocol, or infrared heat regimen.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            2. Third-Party Merchant Pricing, Stock &amp; Fulfillment
          </h2>
          <p>
            {siteConfig.name} does not manufacture, warehouse, sell, or ship physical products. While our audit desks verify direct-store checkout pricing, subscription discounts, and container net weights as of the date stamped on each guide (e.g., <em>Prices checked Dec 2026</em>), retail merchants may change prices, bundle configurations, shipping thresholds, warranty terms, or product formulations at any time without prior notice.
          </p>
          <p>
            The live price, tax, shipping calculation, and stock status displayed inside the destination merchant&apos;s official checkout cart always govern your purchase. If you spot a discrepancy between a merchant&apos;s live cart and our published unit-cost tables, please notify{' '}
            <a
              href={`mailto:${siteConfig.correctionsEmail}`}
              className="font-mono-meta underline hover:text-[var(--color-amber)]"
            >
              {siteConfig.correctionsEmail}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            3. Intellectual Property &amp; Fair Citation
          </h2>
          <p>
            Original comparative prose, scoring frameworks, unit-economics tables, and custom monograph illustrations on {siteConfig.name} are protected by applicable copyright laws. Product names, trademarks, and official studio packshots (credited as <em>Photo: Courtesy of [Brand]</em>) remain the property of their respective trademark owners and are used strictly for nominative editorial identification and comparative review.
          </p>
        </section>

        <section>
          <h2 className="font-heading mb-3 text-[26px] font-medium text-[var(--color-ink)]">
            4. Limitation of Liability &amp; External Links
          </h2>
          <p>
            {siteConfig.name} provides its comparative research on an &quot;as-is&quot; and &quot;as-available&quot; basis without warranties of any kind, express or implied. To the fullest extent permitted by applicable US law, {siteConfig.name} and its contributors shall not be liable for any indirect, incidental, consequential, or reliance damages arising from product use, merchant fulfillment disputes, or third-party website content. Review our{' '}
            <Link href="/affiliate-disclosure" className="underline hover:text-[var(--color-amber)]">
              Affiliate Disclosure
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="underline hover:text-[var(--color-amber)]">
              Privacy Policy
            </Link>{' '}
            for complete commercial and data disclosures.
          </p>
        </section>
      </div>
    </div>
  );
}
