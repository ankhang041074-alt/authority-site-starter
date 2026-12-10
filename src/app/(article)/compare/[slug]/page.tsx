import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  comparisons,
  getAuthorBySlug,
  getComparisonBySlug,
  getGuideBySlug,
  getKeepReadingCards,
  getPillarBySlug,
  siteConfig,
} from '@/data';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import { withBasePath } from '@/data/site.config';
import { buildClusterNavCardList } from '@/lib/cluster-cards';
import { buildPageMetadata, isUkRegionalSlug } from '@/lib/metadata';
import { buildCompareJsonLd, safeJsonLdStringify } from '@/lib/schema';
import {
  cleanBrandName,
  formatProductDisplayName,
  nameContainsBrand,
  stripLeadingBrand,
} from '@/lib/product-name';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';
import {
  ArticleRubric,
  ClusterNavCards,
  CredentialedByline,
  FaqAccordionSection,
  formatMonthYear,
  KeepReadingGrid,
  MedicalDisclaimerBox,
} from '@/components/article/ArticleSharedBlocks';
import { ArticleMobileJumpBar } from '@/components/article/ArticleStickyToc';
import { CouponCopyBadge } from '@/components/article/CouponCopyBadge';
import { ShareArticleBar } from '@/components/article/ShareArticleBar';
import { LiveStorefrontDealCallout } from '@/components/article/LiveStorefrontDealCallout';
import { fetchLiveStorefrontDealForSlug } from '@/lib/live-deals';

export const revalidate = 900;

interface ComparePageProps {
  params: Promise<{ slug: string }>;
}

function compactContenderModelLabel(rawName: string): string {
  const cleaned = rawName
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(
      /\b(Irish|Superfood|Camera Backpack|with Laptop Sleeve|Broad-Spectrum|Drink Mix|Powder Tub|CarPlay AI Box|Dual-Zone Wheeled 12V Fridge|Dual-Zone Overlanding Fridge|Mirror Cabinet with Shaver Socket|Dimmable LED Wall Mirror|Shaver LED Cabinet|Anti-Fog LED Mirror)\b/gi,
      '',
    )
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= 24) {
    return cleaned;
  }
  const words = cleaned.split(' ');
  const parts: string[] = [];
  for (const word of words) {
    const candidate = parts.length > 0 ? `${parts.join(' ')} ${word}` : word;
    if (candidate.length > 24) break;
    parts.push(word);
  }
  return parts.length > 0 ? parts.join(' ') : cleaned.slice(0, 24).trim();
}

function compactBrandLabel(rawBrand: string): string {
  return cleanBrandName(rawBrand);
}

export async function generateStaticParams() {
  return comparisons.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: ComparePageProps): Promise<Metadata> {
  const { slug } = await params;
  const compare = getComparisonBySlug(slug);
  if (!compare) return {};

  const imagePath =
    compare.contenderA.imageUrl ?? compare.contenderB.imageUrl ?? '/og-editorial.png';
  const additionalImagePaths =
    compare.contenderA.imageUrl &&
    compare.contenderB.imageUrl &&
    compare.contenderB.imageUrl !== compare.contenderA.imageUrl
      ? [
          {
            path: compare.contenderB.imageUrl,
            alt: formatProductDisplayName(compare.contenderB.brand, compare.contenderB.name),
          },
        ]
      : [];

  return buildPageMetadata({
    title: compare.seoTitle,
    description: compare.seoDescription,
    path: `/compare/${compare.slug}`,
    ogType: 'article',
    imagePath,
    additionalImagePaths,
    imageAlt: compare.title,
    publishedTime: compare.publishedAt,
    modifiedTime: compare.updatedAt,
    locale: isUkRegionalSlug(compare.slug) ? 'en-GB' : 'en-US',
  });
}

export default async function CompareDetailPage({ params }: ComparePageProps) {
  const { slug } = await params;
  const compare = getComparisonBySlug(slug);
  if (!compare) {
    notFound();
  }

  const pillar = getPillarBySlug(compare.pillar);
  const author = getAuthorBySlug(compare.authorSlug);
  const reviewer = compare.reviewerSlug ? getAuthorBySlug(compare.reviewerSlug) : undefined;
  const checkedMonthYear = formatMonthYear(compare.updatedAt);
  const parentGuide = getGuideBySlug(compare.clusterLinks.guideSlug);
  const clusterCards = buildClusterNavCardList(
    compare.clusterLinks,
    `/compare/${compare.slug}`,
    compare.vertical,
    parentGuide?.clusterLinks.reviewSlugs,
  );
  const keepReading = getKeepReadingCards(
    `/compare/${compare.slug}`,
    compare.pillar,
    3,
    compare.vertical,
    clusterCards.map((c) => c.href),
  );
  const jsonLd = buildCompareJsonLd(compare);
  const liveDeal = await fetchLiveStorefrontDealForSlug(compare.slug);
  const skin =
    compare.categorySkin ?? (compare.vertical === 'gear' ? 'hobby-tech' : 'wellness');

  const mobileSections = [
    { id: 'quick-verdict', label: 'Verdict' },
    { id: 'at-a-glance', label: 'Showdown' },
    { id: 'h2h-table-heading', label: 'Spec Matrix' },
    { id: 'pros-cons', label: 'Pros & Cons' },
    { id: 'decision-matrix', label: 'Choose If' },
    ...(compare.faqs.length > 0 ? [{ id: 'faq', label: 'FAQ' }] : []),
  ];

  const verdictLine =
    compare.quickVerdictSummary ??
    compare.finalVerdict.paragraphs[0] ??
    compare.sapo;

  const isSameBrand =
    compactBrandLabel(compare.contenderA.brand).toLowerCase() ===
    compactBrandLabel(compare.contenderB.brand).toLowerCase();
  const h2hHeaderA = isSameBrand
    ? compactContenderModelLabel(compare.contenderA.name)
    : compare.contenderA.brand;
  const h2hHeaderB = isSameBrand
    ? compactContenderModelLabel(compare.contenderB.name)
    : compare.contenderB.brand;
  const h2hEdgeA = isSameBrand
    ? h2hHeaderA
    : compactBrandLabel(compare.contenderA.brand);
  const h2hEdgeB = isSameBrand
    ? h2hHeaderB
    : compactBrandLabel(compare.contenderB.brand);

  return (
    <article className="compare-article-page" data-category-skin={skin}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <ArticleMobileJumpBar sections={mobileSections} />

      <header className="article-header-shell compare-header-shell frame-reading pt-5 sm:pt-10">
        <ArticleRubric
          primaryLabel={pillar?.name ?? compare.pillar}
          primaryHref={`/topics/${compare.pillar}`}
          deskLabel="Comparisons"
          deskHref="/compare"
          kicker={compare.eyebrow}
        />

        <div className="article-header-copy">
          <h1 className="font-heading text-[32px] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--color-ink)] sm:text-[44px]">
            {compare.title}
          </h1>
          <p className="sapo-deck mt-3.5">{compare.sapo}</p>
        </div>

        <CredentialedByline
          author={author}
          reviewer={reviewer}
          updatedAt={compare.updatedAt}
          readTimeMinutes={compare.readTimeMinutes}
          showFtcDisclosure={true}
        />
      </header>

      <div className="compare-reading-shell frame-reading">
        {/* UNBOXED EDITORIAL VERDICT STRIP — Open on #F7F6F2 paper (zero stacked buy-box clutter) while keeping first Buy CTA < 680px on mobile */}
        <section
          id="quick-verdict"
          data-testid="compare-quick-verdict"
          aria-label="Quick Head-to-Head Verdict"
          className="my-2 border-y border-[var(--color-border)] py-2.5 sm:my-6 sm:py-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <p className="eyebrow !text-[10px] !text-[var(--color-amber)] sm:!text-[11px]">
              THE VERDICT <span className="hidden sm:inline">· EXECUTIVE SUMMARY</span>
            </p>
            <span className="font-mono-meta hidden text-[11px] text-[var(--color-muted)] sm:inline">
              {`${compare.contenderA.priceDisplay} vs. ${compare.contenderB.priceDisplay} · Checked ${checkedMonthYear}`}
            </span>
          </div>
          <p className="mt-1.5 text-[13.5px] leading-snug text-[var(--color-ink)] sm:mt-2 sm:text-[15.5px] sm:leading-relaxed">
            {verdictLine}
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:mt-3 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            {[compare.contenderA, compare.contenderB].map((item, idx) => {
              const duplicateQuickLabel =
                isSameBrand &&
                compare.contenderA.ctaLabel.trim() === compare.contenderB.ctaLabel.trim();
              const quickCtaLabel = duplicateQuickLabel
                ? `Check Price: ${idx === 0 ? h2hHeaderA : h2hHeaderB}`
                : item.ctaLabel;
              return (
                <a
                  key={`${item.name}-quick-${idx}`}
                  href={item.ctaUrl}
                  target="_blank"
                  rel={AFFILIATE_REL}
                  referrerPolicy={AFFILIATE_REFERRER_POLICY}
                  data-ref-param={item.refParam}
                  data-ref-id={item.affiliateId}
                  className={
                    idx === 0
                      ? 'btn-editorial-amber btn-buy-cta w-full !px-3 !py-1.5 !text-[11.5px] sm:w-auto sm:!px-4 sm:!py-2 sm:!text-[12.5px]'
                      : 'btn-editorial-secondary w-full !px-3 !py-1.5 !text-[11.5px] sm:w-auto sm:!px-4 sm:!py-2 sm:!text-[12.5px]'
                  }
                >
                  <span>{quickCtaLabel}</span>
                </a>
              );
            })}
          </div>
        </section>

        <LiveStorefrontDealCallout deal={liveDeal} className="my-3 sm:my-5" />

        {/* OPTIONAL PUBLIC CORRECTION BOX (E-E-A-T Transparency Signal) */}
        {compare.correctionNote ? (
          <aside
            data-testid="public-correction-box"
            aria-label="Editorial Correction and Formula Update"
            className="editorial-callout my-7 bg-[var(--bg-surface)] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="eyebrow">{compare.correctionNote.label}</p>
              <span className="font-mono-meta text-[11px] text-[var(--color-muted)]">
                {compare.correctionNote.date}
              </span>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
              {compare.correctionNote.summary}
            </p>
          </aside>
        ) : null}

        {/* AT A GLANCE SPLIT CARD (CSS Subgrid 5-Row Horizontal Lock on >=768px) */}
        <section
          id="at-a-glance"
          aria-label="Contenders At a Glance"
          className="product-review-card editorial-card compare-glance-card my-8 overflow-hidden bg-[var(--bg-surface)]"
        >
          {[compare.contenderA, compare.contenderB].map((item, idx) => {
            const hasVerifiedCoupon = Boolean(
              item.couponCode && item.couponVerified === true,
            );
            const cleanItemBrand = compactBrandLabel(item.brand);
            return (
              <div
                key={item.name}
                id={idx === 0 ? 'contender-a' : 'contender-b'}
                className={`compare-glance-col p-5 sm:p-6 ${
                  idx === 1 ? 'compare-glance-divider' : ''
                }`}
              >
                {/* Subgrid Row 1: Badge + Score */}
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="eyebrow min-w-0 !text-[10px] !text-[var(--color-amber)]">
                      {item.badge}
                    </span>
                    <span className="font-mono-meta shrink-0 whitespace-nowrap text-[10.5px] font-bold uppercase tracking-[0.04em] text-[var(--color-ink)] sm:text-[11px]">
                      {item.labScore}
                    </span>
                  </div>
                </div>

                {/* Subgrid Row 2: Brand + Product Name H2 + Tagline */}
                <div className="mt-2.5">
                  {nameContainsBrand(cleanItemBrand, item.name) ? (
                    <>
                      <p className="font-mono-meta mb-1 text-[11px] font-normal leading-[1.4] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                        {cleanItemBrand}
                      </p>
                      <h2 className="font-heading text-[21px] font-medium leading-tight text-[var(--color-ink)] sm:text-[23px]">
                        {stripLeadingBrand(cleanItemBrand, item.name)}
                      </h2>
                    </>
                  ) : (
                    <h2 className="font-heading text-[21px] font-medium leading-tight text-[var(--color-ink)] sm:text-[23px]">
                      <span className="font-mono-meta mb-1 block text-[11px] font-normal leading-[1.4] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                        {cleanItemBrand}{' '}
                      </span>
                      <span>{stripLeadingBrand(cleanItemBrand, item.name)}</span>
                    </h2>
                  )}
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
                    {item.tagline}
                  </p>
                </div>

                {/* Subgrid Row 3: Uniform 4:3 Studio Specimen Plate + Symmetrical Journalistic Credit */}
                <div className="compare-contender-media my-4 w-full self-center">
                  <EditorialArtwork
                    preset={item.artworkPreset}
                    imageUrl={item.imageUrl}
                    variant="specimen"
                    alt={formatProductDisplayName(item.brand, item.name)}
                    specimenCode={item.specimenCode}
                  />
                  <p className="font-mono-meta mt-1.5 truncate text-[10px] leading-tight tracking-[0.03em] text-[var(--color-muted)]">
                    {item.imageUrl
                      ? `Photo: Courtesy of ${item.photoCredit ?? item.brand}`
                      : `Illustration: ${siteConfig.name} Monograph`}
                  </p>
                </div>

                {/* Subgrid Row 4: Price / Key Metric / Best For */}
                <div className="space-y-1.5 border-t border-[var(--color-border)] pt-3 text-[13px]">
                  <p>
                    <strong className="font-mono-meta text-[11px] uppercase text-[var(--color-muted)]">
                      Price:{' '}
                    </strong>
                    <span className="font-semibold text-[var(--color-ink)]">
                      {item.priceDisplay}
                    </span>{' '}
                    <span className="font-mono-meta text-[10.5px] text-[var(--color-muted)]">
                      {`(${checkedMonthYear})`}
                    </span>
                  </p>
                  <p>
                    <strong className="font-mono-meta text-[11px] uppercase text-[var(--color-muted)]">
                      Key Metric:{' '}
                    </strong>
                    <span className="font-medium text-[var(--color-amber)]">
                      {item.unitMetric}
                    </span>
                  </p>
                  <p>
                    <strong className="font-mono-meta text-[11px] uppercase text-[var(--color-muted)]">
                      Best For:{' '}
                    </strong>
                    <span>{item.bestFor}</span>
                  </p>
                </div>

                {/* Subgrid Row 5: Verified Coupon + Calm Attribution CTA */}
                <div className="mt-5 w-full space-y-2.5 self-end">
                  {hasVerifiedCoupon && item.couponCode ? (
                    <CouponCopyBadge code={item.couponCode} />
                  ) : null}
                  <a
                    href={item.ctaUrl}
                    target="_blank"
                    rel={AFFILIATE_REL}
                    referrerPolicy={AFFILIATE_REFERRER_POLICY}
                    data-ref-param={item.refParam}
                    data-ref-id={item.affiliateId}
                    className="btn-editorial-amber btn-buy-cta w-full"
                  >
                    {item.ctaLabel}
                  </a>
                </div>
              </div>
            );
          })}
        </section>

        {/* INTRO WITH DROP-CAP */}
        <div className="rich-text my-8">
          <p className="drop-cap">{compare.introDropCapParagraph}</p>
          {compare.introParagraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {/* HEAD TO HEAD TABLE (Sticky First Column + Mobile Swipe Cue) */}
        <section aria-labelledby="h2h-table-heading" className="my-12">
          <div className="editorial-section-rule mb-4 border-t border-[var(--color-border)] pt-4">
            <p className="eyebrow">{`SPECIFICATION & VALUE MATRIX · CHECKED ${checkedMonthYear.toUpperCase()}`}</p>
            <h2
              id="h2h-table-heading"
              className="font-heading mt-1 text-[24px] font-medium text-[var(--color-ink)] sm:text-[28px]"
            >
              Head-to-Head Specification Comparison
            </h2>
          </div>

          <p className="table-swipe-hint font-mono-meta mb-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)] md:hidden">
            ← Swipe to compare all specs →
          </p>

          <div className="editorial-table-wrap editorial-card bg-[var(--bg-surface)]">
            <table className="editorial-sticky-table w-full min-w-[540px] text-left text-[13.5px] md:min-w-0 lg:text-[14px]">
              <thead>
                <tr className="editorial-thead-row font-mono-meta bg-[var(--bg-canvas)] text-[10.5px] uppercase tracking-[0.09em] text-[var(--color-muted)] lg:text-[11px]">
                  <th className="sticky-col-head min-w-[140px] border-r border-[var(--color-border)] bg-[var(--bg-canvas)] p-3.5 align-bottom md:min-w-[165px]">
                    Criterion
                  </th>
                  {[
                    { label: h2hHeaderA, contender: compare.contenderA, bordered: false },
                    { label: h2hHeaderB, contender: compare.contenderB, bordered: true },
                  ].map((col) => {
                    const imgDims = col.contender.imageUrl
                      ? (IMAGE_DIMENSIONS[col.contender.imageUrl] ?? { width: 1200, height: 900 })
                      : null;
                    const shortScore = col.contender.labScore.split(' ')[0];
                    return (
                      <th
                        key={col.label}
                        className={`p-3 align-bottom ${col.bordered ? 'border-l border-[var(--color-border)]' : ''}`}
                      >
                        <div className="flex items-center gap-2">
                          {col.contender.imageUrl && imgDims ? (
                            <span className="hidden h-8 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-[var(--color-border)] bg-white p-0.5 lg:inline-flex">
                              <img
                                src={withBasePath(col.contender.imageUrl)}
                                alt=""
                                aria-hidden="true"
                                width={imgDims.width}
                                height={imgDims.height}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-contain"
                              />
                            </span>
                          ) : null}
                          <div className="min-w-0">
                            <span className="block leading-tight font-bold text-[var(--color-ink)]">
                              {col.label}
                            </span>
                            {shortScore ? (
                              <span className="mt-1 inline-block rounded-[2px] bg-[var(--color-amber)]/10 px-1.5 py-0.5 text-[9.5px] font-bold tracking-[0.04em] text-[var(--color-amber)]">
                                {` ${shortScore}`}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </th>
                    );
                  })}
                  <th className="border-l border-[var(--color-border)] p-3.5 text-center align-bottom lg:w-[1%] lg:whitespace-nowrap">
                    Edge
                  </th>
                </tr>
              </thead>
              <tbody>
                {compare.headToHeadRows.map((row) => (
                  <tr key={row.criterion} className="bg-[var(--bg-surface)]">
                    <td className="sticky-col-cell min-w-[140px] border-r border-[var(--color-border)] bg-[var(--bg-surface)] p-3.5 align-top font-semibold text-[var(--color-ink)] md:min-w-[165px]">
                      {row.criterion}
                    </td>
                    <td
                      className={`p-3.5 align-top leading-relaxed ${
                        row.winner === 'A'
                          ? 'font-medium text-[var(--color-ink)]'
                          : 'text-[var(--color-hero-sub)]'
                      }`}
                    >
                      {row.contenderAValue}
                    </td>
                    <td
                      className={`border-l border-[var(--color-border)] p-3.5 align-top leading-relaxed ${
                        row.winner === 'B'
                          ? 'font-medium text-[var(--color-ink)]'
                          : 'text-[var(--color-hero-sub)]'
                      }`}
                    >
                      {row.contenderBValue}
                    </td>
                    <td className="font-mono-meta border-l border-[var(--color-border)] p-3.5 text-center align-middle text-[11px] font-bold uppercase text-[var(--color-amber)] lg:w-[1%] lg:whitespace-nowrap">
                      {row.winner === 'A'
                        ? h2hEdgeA
                        : row.winner === 'B'
                          ? h2hEdgeB
                          : 'Tie'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="grid grid-cols-1 gap-2 border-t border-[var(--color-border)] bg-[var(--bg-canvas)] p-3.5 sm:grid-cols-2 sm:gap-3">
              {[compare.contenderA, compare.contenderB].map((item, idx) => {
                const duplicateBtnLabel =
                  isSameBrand &&
                  compare.contenderA.ctaLabel.trim() === compare.contenderB.ctaLabel.trim();
                const btnLabel = duplicateBtnLabel
                  ? `Check Price: ${idx === 0 ? h2hHeaderA : h2hHeaderB}`
                  : item.ctaLabel;
                return (
                  <a
                    key={`${item.name}-matrix-cta-${idx}`}
                    href={item.ctaUrl}
                    target="_blank"
                    rel={AFFILIATE_REL}
                    referrerPolicy={AFFILIATE_REFERRER_POLICY}
                    data-ref-param={item.refParam}
                    data-ref-id={item.affiliateId}
                    className={
                      idx === 0
                        ? 'btn-editorial-amber btn-buy-cta w-full !px-3.5 !py-2 !text-[12px]'
                        : 'btn-editorial-secondary w-full !px-3.5 !py-2 !text-[12px]'
                    }
                  >
                    {btnLabel}
                  </a>
                );
              })}
            </div>
            <p
              data-testid="price-variability-note"
              className="border-t border-[var(--color-border)] bg-[var(--bg-canvas)] px-3.5 py-2 text-[11px] leading-snug text-[var(--color-muted)]"
            >
              {`Prices and per-unit math verified ${checkedMonthYear}; brand promotions and multi-pack tiers may vary at checkout.`}
            </p>
          </div>
        </section>

        {/* INGREDIENT / MECHANISM SPOTLIGHT (2x2 Grid) */}
        <section aria-labelledby="spotlight-heading" className="my-12">
          <div className="editorial-section-rule mb-5 border-t border-[var(--color-border)] pt-4">
            <p className="eyebrow">FORMULATION &amp; ENGINEERING DEEP DIVE</p>
            <h2
              id="spotlight-heading"
              className="font-heading mt-1 text-[24px] font-medium text-[var(--color-ink)] sm:text-[28px]"
            >
              4 Mechanisms Separating These Contenders
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {compare.ingredientSpotlights.map((spot) => (
              <div
                key={spot.tag}
                className="editorial-card flex flex-col justify-between bg-[var(--bg-surface)] p-5"
              >
                <div>
                  <p className="eyebrow mb-2 !text-[10px]">{spot.tag}</p>
                  <h3 className="font-heading text-[19.5px] font-medium leading-snug text-[var(--color-ink)]">
                    {spot.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
                    {spot.mechanism}
                  </p>
                </div>
                <p className="font-mono-meta mt-4 border-t border-[var(--color-border)] pt-2.5 text-[11px] font-bold text-[var(--color-ink)]">
                  {spot.advantageNote}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* PROS / CONS SPLIT BOX */}
        <section
          id="pros-cons"
          aria-labelledby="pros-cons-heading"
          className="my-12"
        >
          <div className="editorial-section-rule mb-5 border-t border-[var(--color-border)] pt-4">
            <p className="eyebrow">STRENGTHS &amp; TRADE-OFFS</p>
            <h2
              id="pros-cons-heading"
              className="font-heading mt-1 text-[24px] font-medium text-[var(--color-ink)] sm:text-[28px]"
            >
              Side-by-Side Strengths &amp; Limitations
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {[
              {
                label: formatProductDisplayName(
                  compare.contenderA.brand,
                  compare.contenderA.name,
                  ' — ',
                ),
                data: compare.prosCons.contenderA,
              },
              {
                label: formatProductDisplayName(
                  compare.contenderB.brand,
                  compare.contenderB.name,
                  ' — ',
                ),
                data: compare.prosCons.contenderB,
              },
            ].map((entry) => (
              <div
                key={entry.label}
                className="editorial-card bg-[var(--bg-surface)] p-6"
              >
                <h3 className="font-heading border-b border-[var(--color-border)] pb-3 text-[20px] font-medium text-[var(--color-ink)]">
                  {entry.label}
                </h3>

                <div className="mt-4 rounded-[5px] border border-[var(--color-pro)]/20 bg-[var(--color-pro)]/[0.035] p-3.5">
                  <p className="font-mono-meta mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-pro)]">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--color-pro)] text-[10px] font-bold leading-none text-white"
                    >
                      +
                    </span>
                    <span>Strengths</span>
                  </p>
                  <ul className="space-y-2 text-[14px] leading-snug">
                    {entry.data.pros.map((pro, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-[2px] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--color-pro)]/15 text-[10px] font-bold leading-none text-[var(--color-pro)]"
                        >
                          ✓
                        </span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3.5 rounded-[5px] border border-[var(--color-con)]/20 bg-[var(--color-con)]/[0.03] p-3.5">
                  <p className="font-mono-meta mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-con)]">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--color-con)] text-[11px] font-bold leading-none text-white"
                    >
                      –
                    </span>
                    <span>Limitations</span>
                  </p>
                  <ul className="space-y-2 text-[14px] leading-snug">
                    {entry.data.cons.map((con, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-[2px] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--color-con)]/15 text-[11px] font-bold leading-none text-[var(--color-con)]"
                        >
                          –
                        </span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CHOOSE THIS IF SPLIT BOX */}
        <section
          id="decision-matrix"
          aria-labelledby="decision-matrix-heading"
          className="product-review-card editorial-card my-12 overflow-hidden bg-[var(--bg-surface)]"
        >
          <div className="compare-matrix-header bg-[var(--bg-canvas)] px-6 py-3.5">
            <h2 id="decision-matrix-heading" className="eyebrow">
              DECISION MATRIX · WHO SHOULD BUY WHICH
            </h2>
          </div>
          <div className="grid sm:grid-cols-2">
            <div className="p-6">
              <h3 className="font-heading text-[20px] font-medium text-[var(--color-ink)]">
                {`Choose ${
                  isSameBrand
                    ? compare.contenderA.name
                    : compactBrandLabel(compare.contenderA.brand)
                } If…`}
              </h3>
              <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
                {compare.chooseThisIf.chooseA.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-meta font-bold text-[var(--color-amber)]">
                      →
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="compare-matrix-divider border-t border-[var(--color-border)] p-6 sm:border-t-0 sm:border-l">
              <h3 className="font-heading text-[20px] font-medium text-[var(--color-ink)]">
                {`Choose ${
                  isSameBrand
                    ? compare.contenderB.name
                    : compactBrandLabel(compare.contenderB.brand)
                } If…`}
              </h3>
              <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
                {compare.chooseThisIf.chooseB.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-meta font-bold text-[var(--color-amber)]">
                      →
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FINAL VERDICT */}
        <section className="rich-text my-10">
          <h2 className="font-heading mb-4 text-[24px] font-medium text-[var(--color-ink)] sm:text-[28px]">
            {compare.finalVerdict.heading}
          </h2>
          {compare.finalVerdict.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </section>

        <MedicalDisclaimerBox
          text={parentGuide?.medicalDisclaimer ?? siteConfig.medicalDisclaimerDefault}
          vertical={compare.vertical}
        />

        {/* SINGLE NON-DUPLICATED CLUSTER NAVIGATION (Parent Buying Guide + Engineering / Clinical Explainer) */}
        <ClusterNavCards
          heading={
            compare.vertical === 'gear'
              ? 'COMPLETE RANKINGS & ENGINEERING BRIEFS'
              : 'COMPLETE RANKINGS & CLINICAL MECHANISMS'
          }
          cards={clusterCards}
        />

        <FaqAccordionSection faqs={compare.faqs} />

        <ShareArticleBar
          canonicalPath={`/compare/${compare.slug}`}
          title={compare.title}
          label="SHARE THIS COMPARISON"
        />
      </div>

      <div className="mt-14">
        <KeepReadingGrid cards={keepReading} />
      </div>
    </article>
  );
}
