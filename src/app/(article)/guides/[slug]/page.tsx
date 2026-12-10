import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAuthorBySlug,
  getGuideBySlug,
  getKeepReadingCards,
  getPillarBySlug,
  getReviewByProductId,
  guides,
} from '@/data';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
  calculateProductUnitCost,
  shouldShowUnitEconomicsLeaderboard,
} from '@/data/affiliate-links.helper';
import { buildClusterNavCardList } from '@/lib/cluster-cards';
import { buildPageMetadata, isUkRegionalSlug } from '@/lib/metadata';
import { buildGuideJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';
import { LiteYoutubeEmbed } from '@/components/visuals/LiteYoutubeEmbed';
import {
  ArticleRubric,
  BeforeYouCheckoutCard,
  ClusterNavCards,
  CredentialedByline,
  FaqAccordionSection,
  formatEditorialDate,
  formatMonthYear,
  KeepReadingGrid,
  KeyTakeawaysBox,
  MedicalDisclaimerBox,
  OwnerFeedbackCard,
  StudyFindingCard,
} from '@/components/article/ArticleSharedBlocks';
import { ProductReviewCard } from '@/components/article/ProductReviewCard';
import { CompatibilityGateBox } from '@/components/article/CompatibilityGateBox';
import { UnitEconomicsLeaderboard } from '@/components/article/UnitEconomicsLeaderboard';
import { HardwareSpecMatrix } from '@/components/article/HardwareSpecMatrix';
import { isVisualGearSkin } from '@/types/editorial';
import {
  ArticleMobileJumpBar,
  ArticleStickyToc,
} from '@/components/article/ArticleStickyToc';
import { VersionedArticleFlow } from '@/components/article/VersionedArticleFlow';
import { ShareArticleBar } from '@/components/article/ShareArticleBar';
import { LiveStorefrontDealCallout } from '@/components/article/LiveStorefrontDealCallout';
import { fetchLiveStorefrontDealForSlug } from '@/lib/live-deals';

export const revalidate = 900;

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  const imagePath =
    guide.heroImageUrl ?? guide.products[0]?.imageUrl ?? '/og-editorial.png';

  return buildPageMetadata({
    title: guide.seoTitle,
    description: guide.seoDescription,
    path: `/guides/${guide.slug}`,
    ogType: 'article',
    locale: isUkRegionalSlug(guide.slug) ? 'en-GB' : 'en-US',
    imagePath,
    imageAlt: guide.title,
    publishedTime: guide.publishedAt,
    modifiedTime: guide.updatedAt,
  });
}

export default async function GuideDetailPage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const pillar = getPillarBySlug(guide.pillar);
  const author = getAuthorBySlug(guide.authorSlug);
  const reviewer = guide.reviewerSlug ? getAuthorBySlug(guide.reviewerSlug) : undefined;
  const checkedMonthYear = formatMonthYear(guide.updatedAt);
  const clusterCards = buildClusterNavCardList(
    guide.clusterLinks,
    `/guides/${guide.slug}`,
    guide.vertical,
  );
  const keepReading = getKeepReadingCards(
    `/guides/${guide.slug}`,
    guide.pillar,
    3,
    guide.vertical,
    clusterCards.map((c) => c.href),
  );
  const hasUnitLeaderboard = shouldShowUnitEconomicsLeaderboard(guide);
  const hasHardwareMatrix = Boolean(
    guide.hardwareComparisonMatrix && guide.hardwareComparisonMatrix.rows.length > 0,
  );
  const hasCompetition = Boolean(
    guide.competitionSection && guide.competitionSection.eliminated.length > 0,
  );
  const hasCompatibilityGate = Boolean(
    guide.compatibilityGate && guide.compatibilityGate.rules.length > 0,
  );
  const hasStudyFinding = Boolean(guide.studyFinding);
  const resolvedHeroCredit = guide.heroImageUrl
    ? (guide.heroPhotoCredit ?? guide.products[0]?.brand)
    : undefined;

  const jsonLd = buildGuideJsonLd(guide);
  const liveDeal = await fetchLiveStorefrontDealForSlug(guide.slug);
  const skin = guide.categorySkin ?? (guide.vertical === 'gear' ? 'hobby-tech' : 'wellness');
  const isVisualGearMode = isVisualGearSkin(skin);
  const tocProducts = guide.products.map((p) => ({
    id: p.id,
    rank: p.rank,
    brand: p.brand,
    name: p.name,
  }));
  const topWinner =
    guide.products.find((p) => p.id === guide.editorsPickSpotlight.productId) ??
    guide.products[0];
  const winnerCta = topWinner?.ctas.find((c) => c.primary) ?? topWinner?.ctas[0];
  const winnerUnit = topWinner
    ? calculateProductUnitCost(topWinner).formattedUnitCost
    : null;
  const winnerRawPrice = topWinner
    ? (winnerUnit ?? (topWinner.priceDisplay ?? `$${topWinner.price.toFixed(2)}`))
    : '';
  const tocTopPick =
    topWinner && winnerCta
      ? {
          brand: topWinner.brand,
          name: topWinner.name,
          overallScore: topWinner.overallScore,
          priceLine: winnerRawPrice.includes('$')
            ? `${winnerRawPrice} · ${checkedMonthYear}`
            : winnerRawPrice,
          couponCode:
            topWinner.couponVerified === true && topWinner.couponCode
              ? topWinner.couponCode
              : undefined,
          ctaLabel: winnerCta.label,
          ctaUrl: winnerCta.url,
          refParam: winnerCta.refParam,
          affiliateId: winnerCta.affiliateId,
        }
      : undefined;

  const showBuyingDecisionWithPrices = guide.buyingDecision?.placement === 'after-price-table';
  const hasExplicitExternalPickCtas = guide.shortVersionPicks.some((p) =>
    Boolean(p.ctaUrl?.startsWith('http')),
  );
  const deferDealToPriceTable = showBuyingDecisionWithPrices && !hasExplicitExternalPickCtas;
  const buyingDecision = guide.buyingDecision ? (
    <section
      aria-labelledby="buying-decision-heading"
      className="editorial-card my-6 border-t-2 border-t-[var(--color-amber)] bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <h2 id="buying-decision-heading" className="font-heading text-[23px] font-medium leading-tight text-[var(--color-ink)]">
        {guide.buyingDecision.heading}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-hero-sub)]">
        {guide.buyingDecision.intro}
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {guide.buyingDecision.options.map(({ label, detail, productId }) => (
          <li key={label} className="min-w-0 border border-[var(--color-border)] bg-[var(--bg-canvas)] p-3">
            <a className="font-semibold text-[var(--color-ink)] underline decoration-[var(--color-amber)] underline-offset-4" href={`#product-${productId}`}>
              {label}
            </a>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-hero-sub)]">{detail}</p>
          </li>
        ))}
      </ul>
      {guide.buyingDecision.note ? (
        <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted)]">{guide.buyingDecision.note}</p>
      ) : null}
    </section>
  ) : null;

  return (
    <article className="guide-article-page" data-category-skin={skin}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <ArticleMobileJumpBar
        productCount={guide.products.length}
        hasCompatibilityGate={hasCompatibilityGate}
        hasUnitLeaderboard={hasUnitLeaderboard}
        hasHardwareMatrix={hasHardwareMatrix}
        hasCompetition={hasCompetition}
        hasStudyFinding={hasStudyFinding}
        hasFaqs={guide.faqs.length > 0}
        isGearGuide={guide.vertical === 'gear'}
      />

      <div className="article-shell lg:pt-10">
        <ArticleStickyToc
          products={tocProducts}
          topPick={deferDealToPriceTable ? undefined : tocTopPick}
          faqCount={guide.faqs.length}
          isGearGuide={guide.vertical === 'gear'}
          hasCompatibilityGate={hasCompatibilityGate}
          hasStudyFinding={hasStudyFinding}
          hasUnitLeaderboard={hasUnitLeaderboard}
          hasHardwareMatrix={hasHardwareMatrix}
          hasCompetition={hasCompetition}
        />

        <div className="article-main-col min-w-0">
          <header className="article-header-shell guide-header-shell frame-reading pt-5 sm:pt-8 lg:pt-0">
            <ArticleRubric
              primaryLabel={pillar?.name ?? guide.pillar}
              primaryHref={`/topics/${guide.pillar}`}
              deskLabel="Buying Guides"
              deskHref="/guides"
              kicker={guide.eyebrow}
            />

            <div className="article-header-copy">
              <h1 className="font-heading text-[32px] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--color-ink)] sm:text-[44px]">
                {guide.title}
              </h1>
              <p className="sapo-deck mt-3.5">{guide.sapo}</p>
            </div>

            <CredentialedByline
              author={author}
              reviewer={reviewer}
              updatedAt={guide.updatedAt}
              readTimeMinutes={guide.readTimeMinutes}
              testingStatLine={guide.testingStatLine}
              showFtcDisclosure={true}
            />
          </header>

          <VersionedArticleFlow
            shortVersion={
              <div className="layer-short-version frame-reading">
                {!showBuyingDecisionWithPrices ? buyingDecision : null}
                <section
                  aria-labelledby="short-version-heading"
                  className="short-version-box editorial-card my-6 overflow-hidden bg-[var(--bg-surface)] sm:my-8"
                >
                  <div className="flex items-baseline justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--bg-canvas)] px-4 py-3 sm:px-5">
                    <h2
                      id="short-version-heading"
                      className="font-heading text-[19px] font-medium leading-tight text-[var(--color-ink)] sm:text-[21px]"
                    >
                      Our Top Picks
                    </h2>
                    <a
                      href="#top-picks"
                      className="font-mono-meta shrink-0 whitespace-nowrap text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)] transition-colors hover:text-[var(--color-ink)]"
                    >
                      {!showBuyingDecisionWithPrices ? (
                        <span className="hidden sm:inline">{`Prices checked ${checkedMonthYear} · `}</span>
                      ) : null}
                      All {guide.products.length} ranked ↓
                    </a>
                  </div>

                  <div
                    className={`short-version-picks grid gap-px bg-[var(--color-border)] ${
                      guide.shortVersionPicks.length === 1
                        ? 'md:grid-cols-1'
                        : guide.shortVersionPicks.length === 2 ||
                            guide.shortVersionPicks.length === 4
                          ? 'md:grid-cols-2'
                          : 'md:grid-cols-3'
                    }`}
                  >
                    {guide.shortVersionPicks.map((pick) => {
                      const matchedProduct = guide.products.find(
                        (p) =>
                          p.id === pick.productId || `product-${p.id}` === pick.anchorId,
                      );
                      const resolvedAnchor =
                        pick.anchorId ??
                        (matchedProduct ? `product-${matchedProduct.id}` : 'top-picks');
                      const resolvedUnitMetric =
                        pick.unitMetric ??
                        (matchedProduct
                          ? calculateProductUnitCost(matchedProduct).formattedUnitCost
                          : null);
                      const primaryCta = matchedProduct
                        ? (matchedProduct.ctas.find((c) => c.primary) ??
                          matchedProduct.ctas[0])
                        : undefined;
                      const resolvedCtaUrl =
                        pick.ctaUrl ??
                        (showBuyingDecisionWithPrices
                          ? `#${resolvedAnchor}`
                          : (primaryCta?.url ?? '#top-picks'));
                      const isExternalCta = resolvedCtaUrl.startsWith('http');
                      const resolvedCtaLabel =
                        pick.ctaLabel ?? primaryCta?.label ?? 'View Official Store';

                      return (
                        <div
                          key={resolvedAnchor}
                          className="short-version-pick-row bg-[var(--bg-surface)] p-4 md:p-5"
                        >
                          <a
                            href={`#${resolvedAnchor}`}
                            className="short-version-pick-media mt-0.5 block shrink-0 md:mt-0"
                            aria-label={pick.productName}
                          >
                            <EditorialArtwork
                              preset={
                                matchedProduct?.artworkPreset ?? guide.heroArtworkPreset
                              }
                              imageUrl={matchedProduct?.imageUrl}
                              specimenCode={matchedProduct?.specimenCode}
                              variant="specimen"
                              compact={true}
                              alt={pick.productName}
                            />
                          </a>

                          <div className="short-version-pick-body min-h-[77px] min-w-0 md:min-h-0">
                            <div className="flex items-center justify-between gap-2 md:mt-3">
                              <p className="font-mono-meta min-w-0 truncate text-[9.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-amber)]">
                                {pick.badge}
                              </p>
                              {typeof matchedProduct?.overallScore === 'number' ? (
                                <span className="font-mono-meta shrink-0 rounded-[3px] border border-[var(--color-amber)]/25 bg-[var(--color-amber)]/[0.07] px-1.5 py-0.5 text-[9.5px] font-bold tracking-[0.04em] text-[var(--color-amber)]">
                                  {`${matchedProduct.overallScore.toFixed(1)}/10`}
                                </span>
                              ) : null}
                            </div>
                            <a
                              href={`#${resolvedAnchor}`}
                              className="short-version-pick-title font-heading mt-0.5 block text-[16.5px] font-medium leading-[1.2] text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)] md:mt-1 md:text-[18px]"
                            >
                              {pick.productName}
                            </a>
                            <p className="short-version-pick-summary mt-1 text-[12.5px] leading-[1.42] text-[var(--color-hero-sub)] md:mt-1.5 md:text-[13px]">
                              {pick.summary}
                            </p>
                          </div>

                          <div className="short-version-pick-footer flex flex-col items-stretch justify-between gap-1.5 border-t border-[var(--color-border)] pt-2.5 md:mt-4 md:gap-2 md:pt-3">
                            <div className="flex min-h-[16px] items-center justify-between gap-2">
                              {resolvedUnitMetric ? (
                                <span className="font-mono-meta min-w-0 truncate text-[10.5px] font-medium text-[var(--color-ink)]">
                                  {resolvedUnitMetric}
                                </span>
                              ) : (
                                <span />
                              )}
                              {isExternalCta ? (
                                <a
                                  href={`#${resolvedAnchor}`}
                                  className="font-mono-meta shrink-0 text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)] underline decoration-[var(--color-border)] underline-offset-2 transition-colors hover:text-[var(--color-amber)]"
                                >
                                  Audit ↓
                                </a>
                              ) : null}
                            </div>
                            <a
                              href={resolvedCtaUrl}
                              target={isExternalCta ? '_blank' : undefined}
                              rel={isExternalCta ? AFFILIATE_REL : undefined}
                              referrerPolicy={
                                isExternalCta ? AFFILIATE_REFERRER_POLICY : undefined
                              }
                              data-ref-param={isExternalCta ? primaryCta?.refParam : undefined}
                              data-ref-id={isExternalCta ? primaryCta?.affiliateId : undefined}
                              className={
                                isExternalCta
                                  ? 'btn-editorial-amber btn-buy-cta short-version-cta w-full !px-3 !py-2 !text-[12px]'
                                  : 'btn-editorial-secondary short-version-cta w-full !px-3 !py-2 !text-[12px]'
                              }
                            >
                              {resolvedCtaLabel}
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p
                    data-testid="price-variability-note"
                    className="border-t border-[var(--color-border)] bg-[var(--bg-canvas)] px-4 py-2 text-[11px] leading-snug text-[var(--color-muted)]"
                  >
                    {`Prices and per-unit math verified ${checkedMonthYear}; brand promotions and multi-pack tiers may vary at checkout.`}
                  </p>
                </section>
                {!deferDealToPriceTable ? (
                  <LiveStorefrontDealCallout deal={liveDeal} className="mb-6 sm:mb-8" />
                ) : null}
              </div>
            }
            hero={
              <figure className="layer-hero frame-mid my-7 sm:my-9">
                <EditorialArtwork
                  preset={guide.heroArtworkPreset}
                  imageUrl={guide.heroImageUrl}
                  imageFit={guide.heroImageFit}
                  imagePosition={guide.heroImagePosition}
                  priority={true}
                  alt={guide.title}
                  specimenCode={`${pillar?.name.toUpperCase() ?? 'AUDIT'} · ${formatEditorialDate(guide.updatedAt).toUpperCase()}`}
                  aspectClassName="hero-artwork-aspect aspect-[3/2]"
                />
                <figcaption className="font-mono-meta mt-2.5 text-[11px] leading-relaxed text-[var(--color-muted)]">
                  {guide.heroCaption}
                  {resolvedHeroCredit ? ` Photo: Courtesy of ${resolvedHeroCredit}.` : ''}
                </figcaption>
              </figure>
            }
            intro={
              <div id="editorial-intro" className="layer-intro frame-reading">
                {isVisualGearMode ? (
                  <>
                    {/* Visible 40–55 Word Answer Capsule for Human Scanners & GEO/AEO Extraction */}
                    <aside
                      data-testid="editors-pick-spotlight"
                      aria-label="Top Pick Audit Rationale"
                      className="my-6 border-l-2 border-[var(--color-amber)] pl-4 sm:pl-5"
                    >
                      <p className="eyebrow !text-[10px] !text-[var(--color-amber)]">
                        {guide.editorsPickSpotlight.kicker}
                      </p>
                      <p className="font-heading mt-1 text-[19px] font-medium leading-snug text-[var(--color-ink)] sm:text-[21px]">
                        {guide.editorsPickSpotlight.headline}
                      </p>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)]">
                        {guide.editorsPickSpotlight.rationale}
                      </p>
                      <p className="font-mono-meta mt-2 text-[11px] font-semibold text-[var(--color-ink)]">
                        {guide.editorsPickSpotlight.decisiveMetric}
                      </p>
                    </aside>

                    <KeyTakeawaysBox items={guide.keyTakeaways} />

                    <CompatibilityGateBox gate={guide.compatibilityGate} />

                    {guide.officialVideoEmbed ? (
                      <LiteYoutubeEmbed {...guide.officialVideoEmbed} />
                    ) : null}

                    <div className="rich-text my-6">
                      <p className="drop-cap">{guide.introDropCapParagraph}</p>
                      {guide.introParagraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    <MedicalDisclaimerBox
                      text={guide.medicalDisclaimer}
                      vertical={guide.vertical}
                    />
                  </>
                ) : (
                  <>
                    <div className="rich-text my-7">
                      <p className="drop-cap">{guide.introDropCapParagraph}</p>
                      {guide.introParagraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    {guide.officialVideoEmbed ? (
                      <LiteYoutubeEmbed {...guide.officialVideoEmbed} />
                    ) : null}

                    {/* Unboxed Editor's Pick Rationale Spotlight (Zero Extra Card Clutter) */}
                    <aside
                      data-testid="editors-pick-spotlight"
                      aria-label="Top Pick Audit Rationale"
                      className="my-7 border-l-2 border-[var(--color-amber)] pl-4 sm:pl-5"
                    >
                      <p className="eyebrow !text-[10px] !text-[var(--color-amber)]">
                        {guide.editorsPickSpotlight.kicker}
                      </p>
                      <p className="font-heading mt-1 text-[19px] font-medium leading-snug text-[var(--color-ink)] sm:text-[21px]">
                        {guide.editorsPickSpotlight.headline}
                      </p>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)]">
                        {guide.editorsPickSpotlight.rationale}
                      </p>
                      <p className="font-mono-meta mt-2 text-[11px] font-semibold text-[var(--color-ink)]">
                        {guide.editorsPickSpotlight.decisiveMetric}
                      </p>
                    </aside>

                    <KeyTakeawaysBox items={guide.keyTakeaways} />

                    <CompatibilityGateBox gate={guide.compatibilityGate} />

                    <MedicalDisclaimerBox
                      text={guide.medicalDisclaimer}
                      vertical={guide.vertical}
                    />
                  </>
                )}
              </div>
            }
            methodology={
              <div className="layer-methodology frame-reading">
                <section className={isVisualGearMode ? 'my-6' : 'my-10'}>
                  <div className="editorial-section-rule border-t border-[var(--color-border)] pt-4">
                    <p className="eyebrow mb-1">HOW WE EVALUATED &amp; SCORED</p>
                    <h2 className="font-heading text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]">
                      {guide.testingMethodology.heading}
                    </h2>
                  </div>

                  {guide.testingMethodology.scoringWeights &&
                  guide.testingMethodology.scoringWeights.length > 0 ? (
                    <dl
                      data-testid="methodology-weights"
                      className="my-5 grid grid-cols-2 gap-x-5 gap-y-3 border-y border-[var(--color-border)] py-3.5 sm:grid-cols-4"
                    >
                      {guide.testingMethodology.scoringWeights.map((item) => (
                        <div key={item.label} className="min-w-0">
                          <dt className="font-mono-meta text-[18px] font-bold leading-none text-[var(--color-amber)]">
                            {item.weight}%
                          </dt>
                          <dd className="mt-1 text-[12px] leading-snug text-[var(--color-muted)]">
                            {item.label}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}

                  {isVisualGearMode ? (
                    <details className="tech-notes-drawer mt-3 rounded-[2px] border border-[var(--color-border)] bg-[var(--bg-surface)] px-4 py-2.5">
                      <summary className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)] hover:text-[var(--color-ink)]">
                        <span>Read Scoring Methodology Details</span>
                        <span className="drawer-chevron text-[var(--color-cta)]" aria-hidden="true">
                          ▸
                        </span>
                      </summary>
                      <div className="rich-text mt-3">
                        {guide.testingMethodology.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    </details>
                  ) : (
                    <div className="rich-text mt-4">
                      {guide.testingMethodology.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  )}
                  {guide.testingMethodology.sources?.length ? (
                    <div className="rich-text mt-4">
                      <h3>Sources you can check</h3>
                      <ul>
                        {guide.testingMethodology.sources.map(({ label, url }) => (
                          <li key={url}><a href={url}>{label}</a></li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </section>
              </div>
            }
            products={
              <div className="layer-products frame-reading">
                <section
                  id="top-picks"
                  aria-label="Ranked Product Reviews"
                  className="my-10 space-y-8"
                >
                  <div className="editorial-section-rule border-t border-[var(--color-border)] pt-4">
                    <p className="eyebrow">
                      FULL AUDIT RANKINGS · #1 TO #{guide.products.length}
                    </p>
                    <h2 className="font-heading mt-1 text-[24px] font-medium text-[var(--color-ink)] sm:text-[30px]">
                      The Audited Contenders, Ranked
                    </h2>
                  </div>

                  {guide.products.map((product) => {
                    const standaloneReview = getReviewByProductId(product.id);
                    return (
                      <ProductReviewCard
                        key={product.id}
                        product={product}
                        skin={skin}
                        priceCheckedAt={guide.updatedAt}
                        standaloneReviewHref={
                          standaloneReview ? `/reviews/${standaloneReview.slug}` : undefined
                        }
                      />
                    );
                  })}
                </section>
              </div>
            }
            leaderboard={
              hasUnitLeaderboard ||
              hasHardwareMatrix ||
              showBuyingDecisionWithPrices ||
              guide.beforeYouCheckout ? (
                <div className="layer-leaderboard frame-reading">
                  <UnitEconomicsLeaderboard guide={guide} />
                  <HardwareSpecMatrix
                    matrix={guide.hardwareComparisonMatrix}
                    updatedAt={guide.updatedAt}
                  />
                  {showBuyingDecisionWithPrices ? (
                    <>
                      {buyingDecision}
                      {deferDealToPriceTable ? (
                        <LiveStorefrontDealCallout deal={liveDeal} className="mb-6 sm:mb-8" />
                      ) : null}
                    </>
                  ) : null}
                  <BeforeYouCheckoutCard config={guide.beforeYouCheckout} />
                </div>
              ) : null
            }
            competition={
              guide.competitionSection &&
              guide.competitionSection.eliminated.length > 0 ? (
                <div className="layer-competition frame-reading">
                  <section
                    id="the-competition"
                    data-testid="competition-section"
                    aria-labelledby="competition-heading"
                    className="editorial-section-rule my-12 border-t border-[var(--color-border)] pt-6"
                  >
                    <p className="eyebrow mb-2">
                      {guide.competitionSection.eyebrow ??
                        'THE COMPETITION · WHAT WE ELIMINATED'}
                    </p>
                    <h2
                      id="competition-heading"
                      className="font-heading text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]"
                    >
                      {guide.competitionSection.heading}
                    </h2>
                    <p className="mt-3 text-[16px] leading-relaxed text-[var(--color-hero-sub)]">
                      {guide.competitionSection.intro}
                    </p>

                    {isVisualGearMode ? (
                      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                        {guide.competitionSection.eliminated.map((entry) => (
                          <div
                            key={entry.name}
                            className="rounded-[4px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-ink)] bg-[var(--bg-surface)] p-4 shadow-sm"
                          >
                            <dt className="font-heading text-[16.5px] font-bold leading-snug text-[var(--color-ink)]">
                              {entry.name}
                            </dt>
                            <dd className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--color-hero-sub)]">
                              {entry.reason}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <dl className="mt-5 divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                        {guide.competitionSection.eliminated.map((entry) => (
                          <div key={entry.name} className="py-4">
                            <dt className="font-heading text-[18.5px] font-medium text-[var(--color-ink)]">
                              {entry.name}
                            </dt>
                            <dd className="mt-1 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)]">
                              {entry.reason}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </section>
                </div>
              ) : null
            }
            ritual={
              <div className="layer-ritual frame-reading">
                <section
                  id="the-ritual"
                  aria-labelledby="ritual-protocol-heading"
                  className="editorial-section-rule my-14 border-t border-[var(--color-border)] pt-6"
                >
                  <p className="eyebrow mb-2">{guide.ritualTimeline.eyebrow}</p>
                  <h2
                    id="ritual-protocol-heading"
                    className="font-heading text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]"
                  >
                    {guide.ritualTimeline.heading}
                  </h2>
                  <p className="mt-2 text-[16px] text-[var(--color-hero-sub)]">
                    {guide.ritualTimeline.subtitle}
                  </p>

                  {isVisualGearMode ? (
                    <div
                      data-testid="ritual-timeline-open"
                      className="mt-6 grid gap-4 sm:grid-cols-2"
                    >
                      {guide.ritualTimeline.steps.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col rounded-[4px] border border-[var(--color-border)] bg-[var(--bg-surface)] p-4 shadow-sm"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="ritual-time-badge font-mono-meta bg-[var(--color-cta)] px-2 py-0.5 text-[10.5px] font-bold text-white">
                              {step.time}
                            </span>
                            <span className="eyebrow !text-[10px]">{step.windowLabel}</span>
                          </div>
                          <h3 className="font-heading mt-2.5 text-[17px] font-bold leading-snug text-[var(--color-ink)]">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--color-hero-sub)]">
                            {step.instruction}
                          </p>
                          {step.protocolNote ? (
                            <p className="font-mono-meta mt-auto border-t border-[var(--color-border)] pt-2.5 text-[10.5px] text-[var(--color-muted)]">
                              NOTE: {step.protocolNote}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    /* Open, unboxed editorial timeline steps directly on #F7F6F2 paper canvas */
                    <div
                      data-testid="ritual-timeline-open"
                      className="ritual-timeline-rail mt-7 ml-1.5 divide-y divide-[var(--color-border)] pl-6"
                    >
                      {guide.ritualTimeline.steps.map((step, idx) => (
                        <div
                          key={idx}
                          className="ritual-timeline-step relative py-5 first:pt-1 last:pb-1"
                        >
                          <span
                            aria-hidden="true"
                            className={`ritual-timeline-dot absolute h-3 w-3 border-2 bg-[var(--bg-canvas)] ${
                              idx === 0 ? 'top-2' : 'top-6'
                            }`}
                          />
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="ritual-time-badge font-mono-meta bg-[var(--color-ink)] px-2 py-0.5 text-[11px] font-bold text-white">
                              {step.time}
                            </span>
                            <span className="eyebrow !text-[10px]">{step.windowLabel}</span>
                          </div>
                          <h3 className="font-heading mt-2 text-[19.5px] font-medium text-[var(--color-ink)] sm:text-[21px]">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
                            {step.instruction}
                          </p>
                          {step.protocolNote ? (
                            <p className="font-mono-meta mt-2 text-[11px] text-[var(--color-muted)]">
                              NOTE: {step.protocolNote}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            }
            evidence={
              guide.studyFinding ? (
                <div className="layer-evidence frame-reading">
                  <StudyFindingCard study={guide.studyFinding} />
                </div>
              ) : null
            }
            conclusion={
              <div className="layer-conclusion frame-reading">
                <OwnerFeedbackCard config={guide.ownerFeedback} />

                <section
                  aria-labelledby="bottom-line-heading"
                  className="editorial-section-rule my-12 border-t border-[var(--color-border)] pt-6"
                >
                  <p className="eyebrow mb-2">FINAL EDITORIAL VERDICT</p>
                  <h2
                    id="bottom-line-heading"
                    className="font-heading text-[24px] font-medium text-[var(--color-ink)] sm:text-[29px]"
                  >
                    {guide.bottomLine.heading}
                  </h2>
                  <div className="rich-text mt-4">
                    {guide.bottomLine.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </section>

                <ClusterNavCards cards={clusterCards} />

                <FaqAccordionSection faqs={guide.faqs} />

                <ShareArticleBar
                  canonicalPath={`/guides/${guide.slug}`}
                  title={guide.title}
                  label="SHARE THIS GUIDE"
                />
              </div>
            }
          />
        </div>
      </div>

      <div className="mt-14">
        <KeepReadingGrid cards={keepReading} />
      </div>
    </article>
  );
}
