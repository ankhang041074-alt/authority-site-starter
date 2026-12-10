import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import type {
  AuthorProfile,
  BeforeYouCheckoutConfig,
  ClinicalStudyCard,
  EditorialVertical,
  FaqItem,
  OwnerFeedbackConfig,
  UnifiedEditorialCard,
} from '@/types/editorial';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatEditorialDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = SHORT_MONTHS[monthIdx];
  if (!monthLabel || day < 1 || day > 31) return isoDate;
  return `${monthLabel} ${day}, ${year}`;
}

export function formatMonthYear(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const monthLabel = SHORT_MONTHS[monthIdx];
  if (!monthLabel) return isoDate;
  return `${monthLabel} ${year}`;
}

export function BreadcrumbBar({
  items,
}: {
  items: Array<{ label: string; href?: string }>;
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="font-mono-meta flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="inline-flex min-w-0 items-center gap-2">
            {idx > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link
                href={item.href}
                className="shrink-0 transition-colors hover:text-[var(--color-amber)]"
              >
                {item.label}
              </Link>
            ) : (
              <span className="truncate text-[var(--color-ink)]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Single-Line US Editorial Rubric (replaces stacked ALL-CAPS Breadcrumb + 2-line Eyebrow):
 * Renders one crisp, flush-left rubric line above H1 across /guides, /compare, and /blog.
 */
export function ArticleRubric({
  primaryLabel,
  primaryHref,
  deskLabel,
  deskHref,
  kicker,
}: {
  primaryLabel: string;
  primaryHref: string;
  deskLabel: string;
  deskHref: string;
  kicker?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="article-rubric mb-2.5 sm:mb-3">
      <ol className="font-mono-meta flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--color-muted)]">
        <li className="shrink-0">
          <Link
            href={primaryHref}
            className="text-[var(--color-amber)] transition-colors hover:text-[var(--color-ink)]"
          >
            {primaryLabel}
          </Link>
        </li>
        <li className="inline-flex shrink-0 items-center gap-2">
          <span aria-hidden="true" className="opacity-45">
            /
          </span>
          <Link
            href={deskHref}
            className="transition-colors hover:text-[var(--color-ink)]"
          >
            {deskLabel}
          </Link>
        </li>
        {kicker ? (
          <li className="hidden min-w-0 items-center gap-2 sm:inline-flex">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span className="truncate font-normal text-[var(--color-muted)]">
              {kicker}
            </span>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}

export function CredentialedByline({
  author,
  reviewer,
  updatedAt,
  readTimeMinutes,
  testingStatLine,
  showFtcDisclosure = true,
}: {
  author?: AuthorProfile;
  reviewer?: AuthorProfile;
  updatedAt: string;
  readTimeMinutes: number;
  testingStatLine?: string;
  showFtcDisclosure?: boolean;
}) {
  return (
    <div className="credentialed-byline mt-3 border-t border-b border-[var(--color-border)] py-2 sm:mt-5 sm:py-3.5">
      <p className="text-[12.5px] leading-[1.28] text-[var(--color-ink)] sm:text-[13.5px] sm:leading-snug">
        <span className="text-[var(--color-muted)]">By </span>
        {author ? (
          <Link
            href={`/author/${author.slug}`}
            className="font-semibold text-[var(--color-ink)] underline decoration-[var(--color-border)] underline-offset-4 transition-colors hover:text-[var(--color-amber)]"
          >
            {author.name}
          </Link>
        ) : (
          <span className="font-semibold">Editorial Audit Desk</span>
        )}
        {reviewer && reviewer.slug !== author?.slug ? (
          <>
            <span className="text-[var(--color-muted)]">{' · '}</span>
            <span
              aria-hidden="true"
              className="mr-1 inline-flex h-3.5 w-3.5 translate-y-[-0.5px] items-center justify-center rounded-full bg-[var(--color-pro)]/15 text-[9.5px] font-bold leading-none text-[var(--color-pro)]"
            >
              ✓
            </span>
            <span className="text-[var(--color-muted)]">Reviewed by </span>
            <Link
              href={`/author/${reviewer.slug}`}
              className="font-medium text-[var(--color-ink)] underline decoration-[var(--color-border)] underline-offset-4 transition-colors hover:text-[var(--color-amber)]"
            >
              {reviewer.name}
            </Link>
          </>
        ) : null}
      </p>

      <p className="font-mono-meta mt-1 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
        {`Updated ${formatEditorialDate(updatedAt)} · ${readTimeMinutes} min read`}
      </p>

      {testingStatLine ? (
        <p
          data-testid="testing-stat-line"
          className="mt-1.5 text-[12px] leading-snug text-[var(--color-muted)] sm:mt-2 sm:text-[12.5px]"
        >
          {testingStatLine}
        </p>
      ) : null}

      {showFtcDisclosure ? (
        <p
          data-testid="ftc-disclosure-top"
          className="mt-1.5 border-t border-[var(--color-border)] pt-1.5 text-[12px] italic leading-snug text-[var(--color-muted)] sm:mt-2.5 sm:pt-2"
        >
          Independently audited specs and lab sheets; we may earn a commission from partner links.{' '}
          <Link
            href="/affiliate-disclosure"
            className="not-italic underline decoration-[var(--color-border)] underline-offset-2 hover:text-[var(--color-ink)]"
          >
            Affiliate disclosure
          </Link>
          {' · '}
          <Link
            href="/editorial-standards"
            className="not-italic underline decoration-[var(--color-border)] underline-offset-2 hover:text-[var(--color-ink)]"
          >
            Editorial standards →
          </Link>
        </p>
      ) : null}
    </div>
  );
}

export function MedicalDisclaimerBox({
  text,
  vertical = 'wellness',
}: {
  text: string;
  vertical?: EditorialVertical;
}) {
  const isGear = vertical === 'gear';
  return (
    <aside
      aria-label={isGear ? 'Safety and Compliance Notice' : 'Medical Disclaimer'}
      className="my-6 border-l-2 border-[var(--color-border)] pl-4 text-[13px] leading-relaxed text-[var(--color-muted)]"
    >
      <span className="font-mono-meta mr-2 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--color-ink)]">
        {isGear ? 'Safety & Compliance Notice:' : 'Clinical & Safety Notice:'}
      </span>
      {text}
    </aside>
  );
}

export function BeforeYouCheckoutCard({
  config,
}: {
  config?: BeforeYouCheckoutConfig;
}) {
  if (!config || config.items.length === 0) return null;

  return (
    <section
      id="before-you-checkout"
      data-testid="before-you-checkout"
      aria-labelledby="before-you-checkout-heading"
      className="editorial-card my-10 border-t-2 border-t-[var(--color-ink)] bg-[var(--bg-surface)] p-5 sm:p-6"
    >
      <p className="eyebrow text-[var(--color-amber)]">
        {config.eyebrow ?? 'BEFORE YOU CHECKOUT · SHIPPING, RETURNS & SALE TIMING'}
      </p>
      <h2
        id="before-you-checkout-heading"
        className="font-heading mt-1 text-[22px] font-medium leading-tight text-[var(--color-ink)] sm:text-[26px]"
      >
        {config.heading}
      </h2>
      {config.summary ? (
        <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)]">
          {config.summary}
        </p>
      ) : null}

      <dl className="mt-5 grid gap-3.5 sm:grid-cols-2">
        {config.items.map((item) => {
          const borderAccent =
            item.tone === 'positive'
              ? 'border-l-[var(--color-cta)]'
              : item.tone === 'caution'
                ? 'border-l-[var(--color-amber)]'
                : 'border-l-[var(--color-ink)]';
          return (
            <div
              key={item.label}
              className={`min-w-0 rounded-[2px] border border-[var(--color-border)] border-l-[3px] ${borderAccent} bg-[var(--bg-canvas)] p-3.5`}
            >
              <dt className="font-mono-meta text-[10.5px] font-bold uppercase tracking-[0.09em] text-[var(--color-ink)]">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--color-hero-sub)]">
                {item.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

export function OwnerFeedbackCard({
  config,
}: {
  config?: OwnerFeedbackConfig;
}) {
  if (!config || (config.praise.length === 0 && config.complaints.length === 0)) {
    return null;
  }

  return (
    <section
      id="owner-feedback"
      data-testid="owner-feedback"
      aria-labelledby="owner-feedback-heading"
      className="editorial-section-rule my-12 border-t border-[var(--color-border)] pt-6"
    >
      <p className="eyebrow mb-1">
        {config.eyebrow ?? 'REAL-WORLD BUYER PATTERNS · POST-PURCHASE FEEDBACK'}
      </p>
      <h2
        id="owner-feedback-heading"
        className="font-heading text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[28px]"
      >
        {config.heading}
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)]">
        {config.contextNote}
      </p>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="editorial-card bg-[var(--bg-surface)] p-5">
          <h3 className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-cta)]">
            What Owners Praise Most
          </h3>
          <ul className="mt-3 space-y-2.5 text-[14.5px] leading-relaxed text-[var(--color-ink)]">
            {config.praise.map((line, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="font-mono-meta font-bold text-[var(--color-cta)]">
                  +
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="editorial-card bg-[var(--bg-surface)] p-5">
          <h3 className="font-mono-meta text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-amber)]">
            Recurring Complaints to Know First
          </h3>
          <ul className="mt-3 space-y-2.5 text-[14.5px] leading-relaxed text-[var(--color-ink)]">
            {config.complaints.map((line, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="font-mono-meta font-bold text-[var(--color-amber)]">
                  −
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function KeyTakeawaysBox({ items }: { items: string[] }) {
  return (
    <section
      aria-label="Key Takeaways"
      className="editorial-card my-7 bg-[var(--bg-surface)] p-5 sm:p-6"
    >
      <p className="eyebrow mb-3">WHAT OUR AUDIT FOUND</p>
      <ul className="space-y-2.5 text-[15.5px] leading-relaxed text-[var(--color-ink)]">
        {items.map((point, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <span className="font-mono-meta mt-0.5 shrink-0 text-[11.5px] font-bold text-[var(--color-amber)]">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="sr-only">{'. '}</span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StudyFindingCard({ study }: { study: ClinicalStudyCard }) {
  const extraCitations = Array.from(
    new Set(
      (study.additionalCitations ?? []).filter(
        (url): url is string => Boolean(url) && url !== study.pubmedUrl,
      ),
    ),
  );
  return (
    <section
      id="clinical-evidence"
      aria-labelledby="clinical-evidence-heading"
      className="study-finding-card editorial-card my-12 bg-[var(--bg-surface)] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <p className="eyebrow">{study.eyebrow ?? 'PRIMARY PUBMED EVIDENCE'}</p>
        <span className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
          {study.journal} · {study.year}
        </span>
      </div>

      <h2
        id="clinical-evidence-heading"
        className="font-heading mt-4 text-[21px] font-medium leading-snug text-[var(--color-ink)] sm:text-[24px]"
      >
        {study.studyTitle}
      </h2>
      <p className="font-mono-meta mt-2 text-[11.5px] text-[var(--color-muted)]">
        DESIGN: {study.studyDesign}
      </p>

      <div className="mt-5 space-y-4 text-[16px] leading-relaxed">
        <div>
          <p className="font-mono-meta mb-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-ink)]">
            What Researchers Found
          </p>
          <p className="text-[var(--color-ink)]">{study.keyFinding}</p>
        </div>

        <div className="border-l-2 border-[var(--color-amber)] pl-4">
          <p className="font-mono-meta mb-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-amber)]">
            Where the Evidence Stops (Study Limitations)
          </p>
          <p className="text-[15px] text-[var(--color-hero-sub)]">{study.limitations}</p>
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--color-border)] pt-4">
        <a
          href={study.pubmedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono-meta inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
        >
          <span>Verify Primary Citation on PubMed ({study.pmid})</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
        {extraCitations.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-[var(--color-muted)]">
            <span className="font-mono-meta uppercase tracking-[0.08em]">
              Supporting PubMed Citations:
            </span>
            {extraCitations.map((url) => {
              const pmidMatch = url.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/i);
              const label = pmidMatch ? `PMID: ${pmidMatch[1]}` : url;
              return (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-meta inline-flex items-center gap-1 underline decoration-[var(--color-border)] underline-offset-2 transition-colors hover:text-[var(--color-amber)]"
                >
                  <span>{label}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function ClusterNavCards({
  heading = 'FURTHER READING IN THIS CLUSTER',
  cards,
}: {
  heading?: string;
  cards: Array<{
    badge: string;
    title: string;
    description: string;
    href: string;
    ctaText: string;
  }>;
}) {
  if (cards.length === 0) return null;
  const primaryCards = cards.slice(0, 6);
  const overflowCards = cards.slice(6);

  return (
    <section aria-label="Topical Cluster Navigation" className="my-12">
      <div className="editorial-section-rule mb-4 border-t border-[var(--color-border)] pt-3">
        <h2 className="eyebrow">{heading}</h2>
      </div>
      <div
        className={`grid gap-5 sm:grid-cols-2 ${
          primaryCards.length >= 3 ? 'md:grid-cols-3' : ''
        }`}
      >
        {primaryCards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="cluster-nav-card editorial-card group flex h-full min-w-0 flex-col justify-between bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--color-ink)]"
          >
            <div className="min-w-0">
              <p className="eyebrow mb-2 truncate !text-[10px]">{card.badge}</p>
              <div
                className={
                  primaryCards.length >= 3
                    ? 'sm:min-h-[44px]'
                    : 'sm:min-h-[49px]'
                }
              >
                <h3
                  className={`font-heading text-pretty font-medium !leading-[1.22] text-[var(--color-ink)] group-hover:text-[var(--color-amber)] sm:line-clamp-2 ${
                    primaryCards.length >= 3 ? 'text-[18px]' : 'text-[20px]'
                  }`}
                >
                  {card.title}
                </h3>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)] sm:line-clamp-3">
                {card.description}
              </p>
            </div>
            <span className="font-mono-meta mt-4 inline-block text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-ink)] group-hover:text-[var(--color-amber)]">
              {card.ctaText} →
            </span>
          </Link>
        ))}
      </div>

      {overflowCards.length > 0 ? (
        <div
          data-testid="cluster-series-directory"
          className="editorial-card mt-5 bg-[var(--bg-surface)] px-4 py-4 sm:px-5"
        >
          <p className="font-mono-meta mb-2.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
            {`More in This Series (${overflowCards.length} Related Reports)`}
          </p>
          <div className="grid gap-x-6 border-t border-[var(--color-border)] sm:grid-cols-2">
            {overflowCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group flex items-center justify-between gap-3 border-b border-[var(--color-border)]/70 py-2.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <span className="font-mono-meta block truncate text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[var(--color-amber)]">
                    {card.badge}
                  </span>
                  <span className="font-heading mt-0.5 block line-clamp-1 text-[16px] font-medium text-[var(--color-ink)] group-hover:text-[var(--color-amber)]">
                    {card.title}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="font-mono-meta shrink-0 text-[12px] font-bold text-[var(--color-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-amber)]"
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function FaqAccordionSection({ faqs }: { faqs: FaqItem[] }) {
  if (faqs.length === 0) return null;
  return (
    <section id="faq" aria-labelledby="faq-heading" className="my-12">
      <div className="editorial-section-rule mb-5 border-t border-[var(--color-border)] pt-4">
        <p className="eyebrow mb-1">FREQUENTLY ASKED QUESTIONS</p>
        <h2
          id="faq-heading"
          className="font-heading text-[24px] font-medium text-[var(--color-ink)] sm:text-[28px]"
        >
          Specification &amp; Practical Questions Answered
        </h2>
      </div>

      <div className="faq-accordion-list editorial-card divide-y divide-[var(--color-border)] overflow-hidden">
        {faqs.map((faq, idx) => (
          <details
            key={idx}
            open={idx === 0}
            className="editorial-faq group bg-[var(--bg-surface)] px-5 py-4"
          >
            <summary className="flex items-start justify-between gap-4">
              <h3 className="font-heading m-0 text-[18px] font-medium !leading-snug text-[var(--color-ink)] sm:text-[19.5px]">
                {faq.question}
              </h3>
              <span className="font-mono-meta mt-0.5 shrink-0 text-[18px] font-bold text-[var(--color-amber)]">
                <span className="faq-plus">+</span>
                <span className="faq-minus">−</span>
              </span>
            </summary>
            <p className="mt-3 pr-6 text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function KeepReadingGrid({ cards }: { cards: UnifiedEditorialCard[] }) {
  if (cards.length === 0) return null;
  return (
    <section
      aria-labelledby="keep-reading-heading"
      className="keep-reading-section border-t border-[var(--color-border)] py-14"
    >
      <div className="keep-reading-container frame-mid">
        <div className="editorial-section-rule mb-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-4">
          <div>
            <p className="eyebrow">KEEP READING</p>
            <h2
              id="keep-reading-heading"
              className="font-heading mt-1 text-[24px] font-medium text-[var(--color-ink)] sm:text-[28px]"
            >
              Related Audits &amp; Protocols
            </h2>
          </div>
          <Link
            href="/guides"
            className="font-mono-meta shrink-0 whitespace-nowrap text-[11.5px] uppercase tracking-[0.1em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
          >
            All Guides →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.href}
              className="keep-reading-card editorial-card flex h-full flex-col justify-between overflow-hidden bg-[var(--bg-surface)] transition-colors hover:border-[var(--color-ink)]"
            >
              <Link href={card.href} className="flex flex-1 flex-col">
                <div className="keep-reading-media">
                  <EditorialArtwork
                    preset={card.artworkPreset}
                    imageUrl={card.imageUrl}
                    imageFit={card.imageFit}
                    imagePosition={card.imagePosition}
                    alt={card.title}
                    aspectClassName="keep-reading-artwork-aspect aspect-[4/3]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="eyebrow mb-2 truncate !text-[10px]">{card.eyebrow}</p>
                  <div className="md:min-h-[48px]">
                    <h3 className="font-heading text-pretty text-[19.5px] font-medium !leading-[1.22] text-[var(--color-ink)] hover:text-[var(--color-amber)] md:line-clamp-2">
                      {card.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)] md:line-clamp-3">
                    {card.sapo}
                  </p>
                </div>
              </Link>
              <div className="font-mono-meta flex items-center justify-between gap-2 border-t border-[var(--color-border)] px-5 py-3 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                <span className="min-w-0 truncate">{card.authorName}</span>
                <span className="sr-only">{' — '}</span>
                <span className="shrink-0">{card.readTimeMinutes}m</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
