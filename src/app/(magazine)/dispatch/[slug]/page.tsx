import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dispatches, getDispatchBySlug } from '@/data/dispatches';
import { siteConfig } from '@/data/site.config';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import { resolvePartnerEntry } from '@/lib/attribution';
import { buildPageMetadata, isUkRegionalSlug } from '@/lib/metadata';
import { buildWebPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { CouponCopyBadge } from '@/components/article/CouponCopyBadge';

export function generateStaticParams() {
  return dispatches.map((issue) => ({ slug: issue.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const issue = getDispatchBySlug(slug);
  if (!issue) {
    return buildPageMetadata({
      title: `Dispatch Not Found | ${siteConfig.name}`,
      description: siteConfig.seoDescription,
      path: '/dispatch',
    });
  }
  return buildPageMetadata({
    title: issue.seoTitle,
    description: issue.seoDescription,
    path: `/dispatch/${issue.slug}`,
    ogType: 'article',
    locale: isUkRegionalSlug(issue.slug) ? 'en-GB' : 'en-US',
    publishedTime: issue.publishedAt,
    modifiedTime: issue.publishedAt,
  });
}

export default async function DispatchIssuePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const issue = getDispatchBySlug(slug);
  if (!issue) {
    notFound();
  }

  const partnerMeta = (() => {
    if (!issue.partnerStoreUrl) return undefined;
    try {
      const host = new URL(issue.partnerStoreUrl).hostname;
      const entry = resolvePartnerEntry(host);
      return entry.active && entry.affiliateId ? entry : undefined;
    } catch {
      return undefined;
    }
  })();

  const jsonLd = buildWebPageJsonLd({
    pageType: 'WebPage',
    title: issue.subject,
    description: issue.seoDescription,
    path: `/dispatch/${issue.slug}`,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: siteConfig.newsletterName, path: '/dispatch' },
      { name: `Issue #${issue.issueNumber}`, path: `/dispatch/${issue.slug}` },
    ],
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <div className="mx-auto max-w-[780px]">
        <div className="mb-6">
          <Link
            href="/dispatch"
            className="font-mono-meta text-[12px] uppercase tracking-[0.12em] text-[var(--color-muted)] transition-colors hover:text-[var(--color-amber)]"
          >
            ← Back to {siteConfig.newsletterName} Archive
          </Link>
        </div>

        <header className="border-b border-[var(--color-border)] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-[12px] uppercase tracking-[0.12em] text-[var(--color-muted)]">
            <span className="font-mono-meta font-semibold text-[var(--color-amber)]">
              {issue.eyebrow}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={issue.publishedAt} className="font-mono-meta">
              Published {issue.publishedAt}
            </time>
            <span aria-hidden="true">·</span>
            <span className="font-mono-meta">{issue.readTimeMinutes} min read</span>
          </div>

          <h1 className="font-heading mt-4 text-[34px] font-medium leading-[1.08] text-[var(--color-ink)] sm:text-[46px]">
            {issue.subject}
          </h1>

          <p className="sapo-deck mt-5">{issue.summary}</p>
        </header>

        <p
          data-testid="ftc-disclosure-top"
          className="mt-6 border-b border-[var(--color-border)] pb-5 text-[12.5px] italic leading-relaxed text-[var(--color-muted)]"
        >
          {siteConfig.ftcDisclosureShort}
        </p>

        {issue.couponCode && issue.partnerStoreUrl ? (
          <aside className="mt-8 rounded border border-[var(--color-border)] bg-[var(--bg-surface)] p-6">
            <p className="eyebrow text-[var(--color-amber)]">VERIFIED PARTNER READER CODE</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <CouponCopyBadge code={issue.couponCode} note={issue.couponNote} />
              </div>
              <a
                href={issue.partnerStoreUrl}
                target="_blank"
                rel={AFFILIATE_REL}
                referrerPolicy={AFFILIATE_REFERRER_POLICY}
                data-ref-param={partnerMeta?.refParam}
                data-ref-id={partnerMeta?.affiliateId}
                className="inline-flex items-center rounded bg-[var(--color-ink)] px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--bg-canvas)] transition-opacity hover:opacity-90"
              >
                Shop {issue.partnerStoreName ?? 'Partner Store'} →
              </a>
            </div>
          </aside>
        ) : null}

        <div className="rich-text mt-10 space-y-8">
          {issue.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="font-heading text-[24px] font-medium text-[var(--color-ink)] sm:text-[28px]">
                {section.heading}
              </h2>
              {section.paragraphs?.map((para) => (
                <p key={para}>{para}</p>
              ))}
              {section.bullets ? (
                <ul className="space-y-3 pl-5 list-disc">
                  {section.bullets.map((bullet) => (
                    <li key={bullet.label}>
                      <strong>{bullet.label}:</strong> {bullet.detail}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <div className="mt-10 rounded border border-[var(--color-border)] p-6">
          <p className="eyebrow mb-2">COMPLETE SPECIFICATION REPORT</p>
          <Link
            href={issue.guidePath}
            className="font-heading text-[22px] font-medium text-[var(--color-ink)] underline underline-offset-4 transition-colors hover:text-[var(--color-amber)]"
          >
            {issue.guideLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
