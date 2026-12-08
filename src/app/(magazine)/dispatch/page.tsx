import type { Metadata } from 'next';
import Link from 'next/link';
import { dispatches } from '@/data/dispatches';
import { siteConfig } from '@/data/site.config';
import { buildPageMetadata } from '@/lib/metadata';
import { buildCollectionPageJsonLd, safeJsonLdStringify } from '@/lib/schema';

const PAGE_TITLE = `${siteConfig.newsletterName} — Archive | ${siteConfig.name}`;
const PAGE_DESC =
  'Public issue archive of The Sift Dispatch: weekly heavy-metal lab COA checks, hardware specification updates, and verified partner reader codes.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/dispatch',
});

export default function DispatchArchivePage() {
  const jsonLd = buildCollectionPageJsonLd({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/dispatch',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: siteConfig.newsletterName, path: '/dispatch' },
    ],
    items: dispatches.map((issue) => ({
      title: issue.subject,
      path: `/dispatch/${issue.slug}`,
    })),
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <div className="editorial-section-bottom-rule max-w-[820px] border-b border-[var(--color-border)] pb-10">
        <p className="eyebrow mb-3">{siteConfig.newsletterName.toUpperCase()} · PUBLIC ARCHIVE</p>
        <h1 className="font-heading text-[38px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[54px]">
          {siteConfig.newsletterName}
        </h1>
        <p className="sapo-deck mt-5">
          {siteConfig.newsletterTagline} Every sent brief is archived publicly below with its original issue number, publication date, and audit-desk citations.
        </p>
      </div>

      <div className="mt-10 divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
        {dispatches.map((issue) => (
          <article key={issue.slug} className="py-8">
            <div className="flex flex-wrap items-center gap-3 text-[12px] uppercase tracking-[0.12em] text-[var(--color-muted)]">
              <span className="font-mono-meta font-semibold text-[var(--color-amber)]">
                {issue.eyebrow}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={issue.publishedAt} className="font-mono-meta">
                {issue.publishedAt}
              </time>
              <span aria-hidden="true">·</span>
              <span className="font-mono-meta">{issue.readTimeMinutes} min read</span>
              {issue.couponCode ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-meta rounded border border-[var(--color-border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-ink)]">
                    READER CODE: {issue.couponCode}
                  </span>
                </>
              ) : null}
            </div>

            <h2 className="font-heading mt-3 text-[26px] font-medium leading-snug text-[var(--color-ink)] sm:text-[32px]">
              <Link
                href={`/dispatch/${issue.slug}`}
                className="transition-colors hover:text-[var(--color-amber)]"
              >
                {issue.subject}
              </Link>
            </h2>

            <p className="mt-3 max-w-[780px] text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
              {issue.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-[14px] font-medium">
              <Link
                href={`/dispatch/${issue.slug}`}
                className="text-[var(--color-ink)] underline underline-offset-4 transition-colors hover:text-[var(--color-amber)]"
              >
                Read Issue #{issue.issueNumber} →
              </Link>
              <Link
                href={issue.guidePath}
                className="text-[var(--color-muted)] transition-colors hover:text-[var(--color-ink)]"
              >
                Full Buying Guide
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
