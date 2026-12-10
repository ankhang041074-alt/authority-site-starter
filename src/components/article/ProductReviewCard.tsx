import Link from 'next/link';
import {
  Cable,
  CarFront,
  Clock,
  Compass,
  Cpu,
  MonitorPlay,
  Radio,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
  calculateProductUnitCost,
} from '@/data/affiliate-links.helper';
import {
  isVisualGearSkin,
  type CategorySkin,
  type GuideProductItem,
  type TelemetrySpecTile,
} from '@/types/editorial';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';
import { ProductMediaGallery } from '@/components/visuals/ProductMediaGallery';
import { LiteYoutubeEmbed } from '@/components/visuals/LiteYoutubeEmbed';
import { CinemaMotionReel } from '@/components/visuals/CinemaMotionReel';
import {
  cleanBrandName,
  formatProductDisplayName,
  nameContainsBrand,
  stripLeadingBrand,
} from '@/lib/product-name';
import { CouponCopyBadge } from './CouponCopyBadge';
import { formatMonthYear } from './ArticleSharedBlocks';

interface ProductReviewCardProps {
  product: GuideProductItem;
  skin?: CategorySkin;
  priceCheckedAt?: string;
  standaloneReviewHref?: string;
  isStandaloneReview?: boolean;
}

function splitTesterLogPrefix(rawLog: string): { label: string; body: string } {
  const match = /^([^:]{4,44}note):\s*(.+)$/i.exec(rawLog.trim());
  if (match) {
    return { label: `${match[1]}:`, body: match[2] };
  }
  return { label: 'Audit Note:', body: rawLog };
}

function TelemetryIcon({ kind }: { kind: TelemetrySpecTile['icon'] }) {
  switch (kind) {
    case 'flight':
      return <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'gnss':
      return <Compass className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'power':
      return <Zap className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'kit':
      return <Radio className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'cpu':
      return <Cpu className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'car':
      return <CarFront className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'wireless':
      return <Wifi className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'screen':
      return <MonitorPlay className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
    case 'hdmi':
      return <Cable className="h-3.5 w-3.5 shrink-0 text-[var(--color-cta)]" aria-hidden="true" />;
  }
}

export function ProductReviewCard({
  product,
  skin = 'wellness',
  priceCheckedAt,
  standaloneReviewHref,
  isStandaloneReview = false,
}: ProductReviewCardProps) {
  const cleanProductBrand = cleanBrandName(product.brand);
  const displayProductName = formatProductDisplayName(product.brand, product.name);
  const displayModelName = stripLeadingBrand(product.brand, product.name);
  const modelAlreadyIncludesBrand = nameContainsBrand(cleanProductBrand, displayModelName);
  const checkedMonthYear = priceCheckedAt ? formatMonthYear(priceCheckedAt) : null;
  const { formattedUnitCost, monthlyCost } = calculateProductUnitCost(product);
  const priceLabel = product.priceDisplay ?? `$${product.price.toFixed(2)}`;
  const primaryCta = product.ctas.find((c) => c.primary) ?? product.ctas[0];
  const secondaryCtas = product.ctas.filter((c) => c !== primaryCta);
  const hasVerifiedCoupon = Boolean(
    product.couponCode && product.couponVerified === true,
  );
  const parsedLog = product.testerLog
    ? splitTesterLogPrefix(product.testerLog)
    : null;
  const narrativeParagraphs = [
    product.whyWeLikeIt,
    ...(product.editorialParagraphs ?? []),
  ].filter(Boolean);
  const isVisualGearMode = isVisualGearSkin(skin);
  const hasGallery = Boolean(product.galleryImages && product.galleryImages.length > 0);
  const hasTelemetryTiles = Boolean(
    isVisualGearMode &&
      product.quickTelemetryTiles &&
      product.quickTelemetryTiles.length > 0,
  );

  const prosConsBlock = (
    <div className="mt-5 grid gap-3.5 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2 sm:gap-4">
      <div className="rounded-[5px] border border-[var(--color-pro)]/20 bg-[var(--color-pro)]/[0.035] p-3.5 sm:p-4">
        <p className="font-mono-meta mb-2.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--color-pro)]">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--color-pro)] text-[10px] font-bold leading-none text-white"
          >
            +
          </span>
          <span>{isVisualGearMode ? 'Why Buy It' : 'Strengths'}</span>
        </p>
        <ul className="space-y-2 text-[14px] leading-snug text-[var(--color-ink)]">
          {product.pros.map((pro, idx) => (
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

      <div className="rounded-[5px] border border-[var(--color-con)]/20 bg-[var(--color-con)]/[0.03] p-3.5 sm:p-4">
        <p className="font-mono-meta mb-2.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--color-con)]">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--color-con)] text-[11px] font-bold leading-none text-white"
          >
            –
          </span>
          <span>{isVisualGearMode ? 'Watch Out For' : 'Flaws & Trade-Offs'}</span>
        </p>
        <ul className="space-y-2 text-[14px] leading-snug text-[var(--color-ink)]">
          {product.cons.map((con, idx) => (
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
  );

  return (
    <article
      id={`product-${product.id}`}
      data-testid={`product-card-${product.rank}`}
      className="product-review-card editorial-card bg-[var(--bg-surface)]"
    >
      {/* Top Rank & Rubric Ribbon — identical px-5 sm:px-7 horizontal axis as card body */}
      <div className="product-card-ribbon grid grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-1.5 bg-[var(--bg-canvas)] px-5 py-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:px-7">
        <span className="product-rank-badge font-mono-meta inline-flex h-6 min-w-6 shrink-0 items-center justify-center bg-[var(--color-ink)] px-1.5 text-[11.5px] font-bold text-white">
          {isStandaloneReview && product.rank > 1
            ? `#${product.rank} IN LINEUP`
            : `#${product.rank}`}
        </span>

        {typeof product.overallScore === 'number' ? (
          <>
            <span className="sr-only">{' — '}</span>
            <span className="product-score-pill font-mono-meta justify-self-end whitespace-nowrap text-[10.5px] font-bold tracking-[0.06em] text-[var(--color-amber)] sm:order-last sm:shrink-0 sm:text-[11px]">
              {isVisualGearMode ? (
                <span
                  aria-hidden="true"
                  className="mr-1.5 hidden tracking-[0.03em] text-[#F59E0B] min-[360px]:inline"
                >
                  {'★'.repeat(Math.max(1, Math.min(5, Math.round(product.overallScore / 2))))}
                  {'☆'.repeat(5 - Math.max(1, Math.min(5, Math.round(product.overallScore / 2))))}
                </span>
              ) : null}
              {`${product.overallScore.toFixed(1)} / 10 AUDIT SCORE`}
            </span>
          </>
        ) : null}

        <span className="sr-only">{' — '}</span>
        <span className="eyebrow col-span-2 min-w-0 leading-snug sm:mr-auto">
          {product.bestForBadge}
        </span>
      </div>

      <div className="product-card-body p-5 sm:p-7">
        {/* US Editorial Hero Split:
            - Mobile (<640px): Brand/Title/Subtitle -> Full-Width 4:3 Studio Specimen -> Buy Zone
            - Desktop (>=640px): Left 236px 4:3 Studio Specimen (+ Gallery) | Right Title + Buy Zone */}
        <div className="product-card-top-grid">
          <div className="product-card-identity">
            {modelAlreadyIncludesBrand ? (
              <>
                <p className="font-mono-meta mb-1 text-[11px] font-normal leading-[1.4] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                  {cleanProductBrand}
                </p>
                <h3 className="product-card-title font-heading text-pretty font-medium text-[var(--color-ink)]">
                  {displayModelName}
                </h3>
              </>
            ) : (
              <h3 className="product-card-title font-heading text-pretty font-medium text-[var(--color-ink)]">
                <span className="font-mono-meta mb-1 block text-[11px] font-normal leading-[1.4] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                  {cleanProductBrand}{' '}
                </span>
                <span>{displayModelName}</span>
              </h3>
            )}
            <p className="product-card-subtitle text-pretty text-[var(--color-hero-sub)]">
              {product.subtitle}
            </p>
          </div>

          <div className="product-card-media">
            {hasGallery ? (
              <ProductMediaGallery
                primaryImageUrl={product.imageUrl}
                galleryImages={product.galleryImages}
                preset={product.artworkPreset ?? 'expedition-backpack'}
                alt={displayProductName}
                specimenCode={product.specimenCode}
                photoCredit={product.photoCredit ?? product.brand}
              />
            ) : (
              <>
                <EditorialArtwork
                  preset={product.artworkPreset ?? 'botanical-jar'}
                  imageUrl={product.imageUrl}
                  variant="specimen"
                  alt={displayProductName}
                  specimenCode={product.specimenCode}
                />
                {product.imageUrl ? (
                  <p
                    data-testid="photo-credit"
                    className="font-mono-meta mt-1.5 text-[10px] tracking-[0.03em] text-[var(--color-muted)]"
                  >
                    {`Photo: Courtesy of ${product.photoCredit ?? product.brand}`}
                  </p>
                ) : null}
              </>
            )}
          </div>

          {/* Single Calm Attribution & Unit-Math Buy Zone */}
          {primaryCta ? (
            <div
              data-testid={`early-buy-strip-${product.rank}`}
              className="product-early-buy-strip mt-4 border-t border-[var(--color-border)] pt-3.5 sm:mt-0"
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-mono-meta text-[13.5px] font-bold text-[var(--color-ink)]">
                  {priceLabel}
                </span>
                {primaryCta.priceHint ? (
                  <span className="font-mono-meta text-[11px] text-[var(--color-muted)]">
                    ({primaryCta.priceHint})
                  </span>
                ) : null}
                {checkedMonthYear ? (
                  <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--color-muted)]">
                    {`Prices checked ${checkedMonthYear} · promos may vary at checkout`}
                  </span>
                ) : null}
              </div>

              {formattedUnitCost ? (
                <p className="font-mono-meta mt-1 text-[11.5px] font-medium text-[var(--color-amber)]">
                  {formattedUnitCost}
                  {!primaryCta.priceHint && !product.subscriptionNote && monthlyCost !== null
                    ? ` · ~$${monthlyCost.toFixed(2)}/mo`
                    : ''}
                </p>
              ) : null}

              {isVisualGearMode && (product.buyItIf || product.skipItIf) ? (
                <div
                  data-testid={`buy-skip-split-${product.rank}`}
                  className="mt-2.5 space-y-1.5 rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-2 text-[12.5px] leading-snug"
                >
                  {product.buyItIf ? (
                    <p className="flex items-start gap-1.5 text-[var(--color-ink)]">
                      <span className="font-mono-meta shrink-0 font-bold text-[var(--color-pro)]">
                        ✓ Buy It If:
                      </span>
                      <span>{product.buyItIf}</span>
                    </p>
                  ) : null}
                  {product.skipItIf ? (
                    <p className="flex items-start gap-1.5 text-[var(--color-hero-sub)]">
                      <span className="font-mono-meta shrink-0 font-bold text-[var(--color-con)]">
                        ✕ Skip It If:
                      </span>
                      <span>{product.skipItIf}</span>
                    </p>
                  ) : null}
                </div>
              ) : isVisualGearMode && product.oneLineVerdict ? (
                <p className="mt-2 border-l-2 border-[var(--color-cta)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[12.5px] font-medium leading-snug text-[var(--color-ink)]">
                  {product.oneLineVerdict}
                </p>
              ) : null}

              {product.subscriptionNote ? (
                <p className="font-mono-meta mt-1 text-[11px] leading-snug text-[var(--color-muted)]">
                  {product.subscriptionNote}
                </p>
              ) : null}

              {hasVerifiedCoupon && product.couponCode ? (
                <div className="mt-2.5">
                  <CouponCopyBadge
                    code={product.couponCode}
                    note={product.couponNote}
                  />
                </div>
              ) : null}

              <div className="mt-3 flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2">
                <a
                  href={primaryCta.url}
                  target="_blank"
                  rel={AFFILIATE_REL}
                  referrerPolicy={AFFILIATE_REFERRER_POLICY}
                  data-ref-param={primaryCta.refParam}
                  data-ref-id={primaryCta.affiliateId}
                  className="btn-editorial-amber btn-buy-cta w-full sm:w-auto"
                >
                  <span>{primaryCta.label}</span>
                </a>

                {secondaryCtas.map((cta, idx) => (
                  <a
                    key={`${cta.label}-${idx}`}
                    href={cta.url}
                    target="_blank"
                    rel={AFFILIATE_REL}
                    referrerPolicy={AFFILIATE_REFERRER_POLICY}
                    data-ref-param={cta.refParam}
                    data-ref-id={cta.affiliateId}
                    className="text-center text-[13px] font-medium text-[var(--color-muted)] underline decoration-[var(--color-border)] underline-offset-4 transition-colors hover:text-[var(--color-ink)] hover:decoration-[var(--color-ink)] sm:text-left"
                  >
                    {cta.label}
                  </a>
                ))}
              </div>

              {standaloneReviewHref ? (
                <div className="mt-2.5 border-t border-[var(--color-border)]/70 pt-2">
                  <Link
                    href={standaloneReviewHref}
                    data-testid={`standalone-review-link-${product.id}`}
                    className="font-mono-meta inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--color-amber)] underline decoration-[var(--color-border)] underline-offset-4 transition-colors hover:text-[var(--color-ink)] hover:decoration-[var(--color-ink)]"
                  >
                    Read Full Single-Product Review →
                  </Link>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Unified Specification / Visual Telemetry Tiles + Weighted Meter Scorecard */}
        <div className="mt-5 grid gap-5 border-t border-[var(--color-border)] pt-4 lg:grid-cols-[1.15fr_1fr]">
          {hasTelemetryTiles ? (
            <div
              data-testid={`telemetry-tiles-${product.rank}`}
              className="grid grid-cols-2 gap-2.5"
            >
              {product.quickTelemetryTiles!.map((tile) => (
                <div
                  key={tile.label}
                  className="flex flex-col justify-between rounded-[2px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-3 py-2.5"
                >
                  <span className="font-mono-meta flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.09em] text-[var(--color-muted)]">
                    <TelemetryIcon kind={tile.icon} />
                    <span className="truncate">{tile.label}</span>
                  </span>
                  <span className="mt-1 text-[13.5px] font-bold leading-snug text-[var(--color-ink)]">
                    {tile.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
              {product.specs.map((spec) => (
                <div key={spec.label} className="min-w-0">
                  <dt className="font-mono-meta text-[10px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
                    {spec.label}
                  </dt>
                  <dd className="mt-0.5 text-[13.5px] font-medium leading-snug text-[var(--color-ink)]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {product.scoreBreakdown && product.scoreBreakdown.length > 0 ? (
            <div
              data-testid={`scorecard-${product.rank}`}
              className="border-t border-[var(--color-border)] pt-3.5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5"
            >
              <p className="font-mono-meta mb-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                Weighted Criteria Scores
              </p>
              <div className="space-y-2 text-[12.5px]">
                {product.scoreBreakdown.map((metric) => {
                  const pctWidth = Math.max(10, Math.min(100, Math.round(metric.score * 10)));
                  return (
                    <div key={metric.label} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-3 text-[var(--color-hero-sub)]">
                        <span className="min-w-0 leading-snug">
                          {metric.label}
                          {typeof metric.weight === 'number' ? (
                            <span className="font-mono-meta ml-1 text-[10.5px] text-[var(--color-muted)]">
                              ({metric.weight}%)
                            </span>
                          ) : null}
                        </span>
                        <strong className="font-mono-meta shrink-0 text-[12px] font-bold text-[var(--color-amber)]">
                          {metric.score.toFixed(1)}
                        </strong>
                      </div>
                      <div
                        className={`relative w-full overflow-hidden rounded-[2px] ${
                          isVisualGearMode
                            ? 'h-2 bg-slate-200'
                            : 'h-1.5 bg-[var(--color-ink)]/[0.08]'
                        }`}
                      >
                        <div
                          className={`h-full ${
                            isVisualGearMode
                              ? 'bg-[var(--color-cta)]'
                              : 'bg-[var(--color-amber)]'
                          }`}
                          style={{ width: `${pctWidth}%` }}
                        />
                        <div
                          aria-hidden="true"
                          className="meter-bar-ticks pointer-events-none absolute inset-0"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {/* Zero-Leak Motion Showcase: Official Factory Auto-Loop Video OR Local CinemaMotionReel */}
        {product.officialVideoEmbed ? (
          <LiteYoutubeEmbed
            {...product.officialVideoEmbed}
            ctaUrl={primaryCta?.url}
            ctaLabel={primaryCta ? `${primaryCta.label} →` : undefined}
            ctaRefParam={primaryCta?.refParam}
            ctaAffiliateId={primaryCta?.affiliateId}
          />
        ) : product.motionReelSlides && product.motionReelSlides.length > 0 ? (
          <CinemaMotionReel
            title={displayProductName}
            slides={product.motionReelSlides}
            ctaUrl={primaryCta?.url}
            ctaLabel={primaryCta ? `${primaryCta.label} →` : undefined}
            ctaRefParam={primaryCta?.refParam}
            ctaAffiliateId={primaryCta?.affiliateId}
          />
        ) : null}

        {isStandaloneReview ? (
          <>
            {hasTelemetryTiles && product.specs.length > 0 ? (
              <dl className="mt-4 grid gap-x-5 gap-y-2.5 rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] p-3.5 sm:grid-cols-2">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="min-w-0">
                    <dt className="font-mono-meta text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--color-muted)]">
                      {spec.label}
                    </dt>
                    <dd className="mt-0.5 text-[13px] font-medium leading-snug text-[var(--color-ink)]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {parsedLog ? (
              <p
                data-testid={`tester-log-${product.rank}`}
                className="mt-4 border-t border-[var(--color-border)] pt-3.5 text-[13.5px] leading-[1.6] text-[var(--color-muted)]"
              >
                <span className="font-mono-meta mr-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]">
                  {parsedLog.label}
                </span>
                {parsedLog.body}
              </p>
            ) : null}

            {prosConsBlock}
          </>
        ) : isVisualGearMode ? (
          <>
            {prosConsBlock}

            <div className="mt-5 space-y-3 border-t border-[var(--color-border)] pt-4 text-[14.5px] leading-[1.65] text-[var(--color-ink)]">
              {narrativeParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
              {parsedLog ? (
                <p
                  data-testid={`tester-log-${product.rank}`}
                  className="pt-1 text-[13px] leading-[1.6] text-[var(--color-muted)]"
                >
                  <span className="font-mono-meta mr-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]">
                    {parsedLog.label}
                  </span>
                  {parsedLog.body}
                </p>
              ) : null}
            </div>

            {hasTelemetryTiles && product.specs.length > 0 ? (
              <details className="tech-notes-drawer mt-4 border-t border-[var(--color-border)] pt-3.5">
                <summary className="font-mono-meta rounded-[2px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-cta)]">
                  <span>Full Specification Table ({product.specs.length} specs)</span>
                  <span className="drawer-chevron text-[var(--color-cta)]" aria-hidden="true">
                    ▸
                  </span>
                </summary>
                <dl className="mt-3 grid gap-x-5 gap-y-2.5 rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-canvas)] p-3.5 sm:grid-cols-2">
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="min-w-0">
                      <dt className="font-mono-meta text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--color-muted)]">
                        {spec.label}
                      </dt>
                      <dd className="mt-0.5 text-[13px] font-medium leading-snug text-[var(--color-ink)]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            ) : null}
          </>
        ) : (
          <>
            {/* Substantive US-Editorial Evaluation Prose (Wellness / Clinical Long-Form) */}
            <div className="mt-5 space-y-3.5 border-t border-[var(--color-border)] pt-4 text-[15.5px] leading-[1.68] text-[var(--color-ink)]">
              {narrativeParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}

              {parsedLog ? (
                <p
                  data-testid={`tester-log-${product.rank}`}
                  className="pt-1 text-[13.5px] leading-[1.6] text-[var(--color-muted)]"
                >
                  <span className="font-mono-meta mr-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]">
                    {parsedLog.label}
                  </span>
                  {parsedLog.body}
                </p>
              ) : null}
            </div>

            {prosConsBlock}
          </>
        )}
      </div>
    </article>
  );
}
