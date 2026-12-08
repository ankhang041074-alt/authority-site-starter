import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAuthorBySlug,
  getKeepReadingCards,
  getPillarBySlug,
  getReviewBySlug,
  reviews,
} from '@/data';
import { buildClusterNavCardList } from '@/lib/cluster-cards';
import { buildPageMetadata, isUkRegionalSlug } from '@/lib/metadata';
import { fetchLiveStorefrontDealForReview } from '@/lib/live-deals';
import { buildReviewJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { formatProductDisplayName } from '@/lib/product-name';
import {
  ArticleRubric,
  BeforeYouCheckoutCard,
  ClusterNavCards,
  CredentialedByline,
  FaqAccordionSection,
  KeepReadingGrid,
  KeyTakeawaysBox,
  MedicalDisclaimerBox,
  OwnerFeedbackCard,
  StudyFindingCard,
} from '@/components/article/ArticleSharedBlocks';
import { CompatibilityGateBox } from '@/components/article/CompatibilityGateBox';
import { LiveStorefrontDealCallout } from '@/components/article/LiveStorefrontDealCallout';
import { ProductReviewCard } from '@/components/article/ProductReviewCard';
import { ShareArticleBar } from '@/components/article/ShareArticleBar';

export const revalidate = 900;

interface ReviewPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return reviews.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: ReviewPageProps): Promise<Metadata> {
  const { slug } = await params;
  const review = getReviewBySlug(slug);
  if (!review) return {};

  const imagePath = review.product.imageUrl ?? '/og-editorial.png';
  const productDisplayName = formatProductDisplayName(
    review.product.brand,
    review.product.name,
  );
  const additionalImagePaths = (review.product.galleryImages ?? []).map((slide) => ({
    path: slide.url,
    alt: `${productDisplayName} — ${slide.label}`,
  }));

  return buildPageMetadata({
    title: review.seoTitle,
    description: review.seoDescription,
    path: `/reviews/${review.slug}`,
    ogType: 'article',
    locale: isUkRegionalSlug(review.slug) ? 'en-GB' : 'en-US',
    imagePath,
    additionalImagePaths,
    imageAlt: review.title,
    publishedTime: review.publishedAt,
    modifiedTime: review.updatedAt,
  });
}

export default async function SingleReviewDetailPage({ params }: ReviewPageProps) {
  const { slug } = await params;
  const review = getReviewBySlug(slug);
  if (!review) {
    notFound();
  }

  const pillar = getPillarBySlug(review.pillar);
  const author = getAuthorBySlug(review.authorSlug);
  const reviewer =
    review.reviewerSlug && review.reviewerSlug !== review.authorSlug
      ? getAuthorBySlug(review.reviewerSlug)
      : undefined;
  const clusterCards = buildClusterNavCardList(
    review.clusterLinks,
    `/reviews/${review.slug}`,
    review.vertical,
  );
  const keepReading = getKeepReadingCards(
    `/reviews/${review.slug}`,
    review.pillar,
    3,
    review.vertical,
    clusterCards.map((c) => c.href),
  );
  const jsonLd = buildReviewJsonLd(review);
  const liveDeal = await fetchLiveStorefrontDealForReview(
    review.clusterLinks.guideSlug,
    review.product,
  );
  const displayProductName = formatProductDisplayName(
    review.product.brand,
    review.product.name,
  );
  const skin =
    review.categorySkin ?? (review.vertical === 'gear' ? 'hobby-tech' : 'wellness');
  const skuMetaLine = [
    review.product.brand,
    review.product.sku ? `SKU ${review.product.sku}` : null,
    typeof review.product.overallScore === 'number'
      ? `${review.product.overallScore.toFixed(1)}/10 Audit Score`
      : null,
    'Single-SKU Independent Review',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <article className="review-article-page" data-category-skin={skin}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <header className="article-header-shell review-header-shell frame-reading pt-5 sm:pt-8 lg:pt-10">
        <ArticleRubric
          primaryLabel={pillar?.name ?? review.pillar}
          primaryHref={`/topics/${review.pillar}`}
          deskLabel="Reviews"
          deskHref="/reviews"
          kicker={review.eyebrow}
        />

        <div className="article-header-copy">
          <h1 className="font-heading text-[32px] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--color-ink)] sm:text-[44px]">
            {review.title}
          </h1>
          <p className="sapo-deck mt-3.5">{review.sapo}</p>
        </div>

        <CredentialedByline
          author={author}
          reviewer={reviewer}
          updatedAt={review.updatedAt}
          readTimeMinutes={review.readTimeMinutes}
          testingStatLine={skuMetaLine}
          showFtcDisclosure={true}
        />
      </header>

      <div className="review-reading-shell frame-reading">
        {/* Active Direct-Store Deal Callout (inherits parent cluster slug, auto-hides when ended) */}
        <LiveStorefrontDealCallout deal={liveDeal} className="my-6 sm:my-7" />

        {/* Visible 40–55 Word Executive Verdict Answer Capsule */}
        <aside
          data-testid="review-executive-verdict"
          aria-label="Executive Verdict"
          className="my-6 border-l-2 border-[var(--color-amber)] bg-[var(--bg-surface)] py-4 pr-4 pl-4 shadow-[var(--shadow-card)] sm:my-7 sm:py-5 sm:pr-6 sm:pl-5"
        >
          <p className="eyebrow !text-[10px] !text-[var(--color-amber)]">
            {review.executiveVerdict.kicker}
          </p>
          <p className="font-heading mt-1 text-[20px] font-medium leading-snug text-[var(--color-ink)] sm:text-[22px]">
            {review.executiveVerdict.headline}
          </p>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)] sm:text-[15px]">
            {review.executiveVerdict.rationale}
          </p>
          <p className="font-mono-meta mt-2.5 text-[11px] font-semibold text-[var(--color-ink)]">
            {review.executiveVerdict.decisiveMetric}
          </p>
        </aside>

        {/* Primary Product Audit Card (gallery/video/telemetry/scorecard/pros/cons/specs/coupon/CTAs — zero self-link) */}
        <section id="product-audit" aria-labelledby="product-audit-heading" className="my-8">
          <div className="editorial-section-rule mb-4 border-t border-[var(--color-border)] pt-4">
            <p className="eyebrow">SPECIFICATION SHEET &amp; WEIGHTED SCORECARD</p>
            <h2
              id="product-audit-heading"
              className="font-heading mt-1 text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[28px]"
            >
              {`${displayProductName} — At a Glance`}
            </h2>
          </div>

          <ProductReviewCard
            product={review.product}
            skin={skin}
            priceCheckedAt={review.updatedAt}
            isStandaloneReview={true}
          />
        </section>

        <CompatibilityGateBox gate={review.compatibilityGate} />

        <BeforeYouCheckoutCard config={review.beforeYouCheckout} />

        <KeyTakeawaysBox items={review.keyTakeaways} />

        <MedicalDisclaimerBox text={review.medicalDisclaimer} vertical={review.vertical} />

        {/* Lead Editorial Prose */}
        <div className="rich-text my-8">
          <p className="drop-cap">{review.introDropCapParagraph}</p>
        </div>

        {/* Deep-Dive Analytical Sections */}
        <div className="mt-10 space-y-12">
          {review.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="rich-text">
              <h2 className="font-heading mb-4 text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}

              {sec.callout ? (
                <div className="editorial-callout my-6 bg-[var(--bg-surface)] p-5">
                  <p className="eyebrow mb-1.5">{sec.callout.label}</p>
                  <p className="text-[16px] leading-relaxed text-[var(--color-ink)]">
                    {sec.callout.body}
                  </p>
                </div>
              ) : null}

              {sec.evidenceTable ? (
                <div className="my-7">
                  <p className="table-swipe-hint font-mono-meta mb-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)] md:hidden">
                    ← Swipe to compare all specs →
                  </p>
                  <div className="editorial-card overflow-hidden bg-[var(--bg-surface)]">
                    <div className="font-mono-meta border-b border-[var(--color-border)] bg-[var(--bg-canvas)] px-4 py-2.5 text-[11px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      {sec.evidenceTable.caption}
                    </div>
                    <div className="editorial-table-scroll overflow-x-auto">
                      <table className="editorial-sticky-table w-full min-w-[520px] text-left text-[13.5px] md:min-w-0 lg:text-[14px]">
                        <thead>
                          <tr className="editorial-thead-row font-mono-meta bg-[var(--bg-surface)] text-[11px] uppercase">
                            {sec.evidenceTable.headers.map((h, hIdx) => (
                              <th
                                key={h}
                                className={`p-3.5 ${
                                  hIdx === 0
                                    ? 'sticky-col-head min-w-[145px] border-r border-[var(--color-border)] bg-[var(--bg-surface)] md:w-[29%] md:min-w-0'
                                    : hIdx > 1
                                      ? 'border-l border-[var(--color-border)]'
                                      : ''
                                }`}
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.evidenceTable.rows.map((r, idx) => (
                            <tr key={idx} className="bg-[var(--bg-surface)]">
                              {r.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`p-3.5 align-top leading-relaxed ${
                                    cIdx === 0
                                      ? 'sticky-col-cell min-w-[145px] border-r border-[var(--color-border)] bg-[var(--bg-surface)] font-semibold text-[var(--color-ink)] md:min-w-0'
                                      : `${cIdx > 1 ? 'border-l border-[var(--color-border)] ' : ''}text-[var(--color-hero-sub)]`
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : null}
            </section>
          ))}
        </div>

        <OwnerFeedbackCard config={review.ownerFeedback} />

        {/* 3 Honest Alternatives */}
        {review.alternatives.length > 0 ? (
          <section
            id="alternatives"
            data-testid="review-alternatives"
            aria-labelledby="alternatives-heading"
            className="editorial-section-rule my-12 border-t border-[var(--color-border)] pt-6"
          >
            <p className="eyebrow mb-1">HONEST ALTERNATIVES TO CONSIDER</p>
            <h2
              id="alternatives-heading"
              className="font-heading text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]"
            >
              {`${review.alternatives.length} Strong Alternatives If This SKU Isn’t Your Exact Fit`}
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {review.alternatives.map((alt, idx) => (
                <div
                  key={alt.name}
                  className="editorial-card flex h-full flex-col justify-between bg-[var(--bg-surface)] p-5"
                >
                  <div>
                    <p className="font-mono-meta mb-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-amber)]">
                      {`OPTION ${String(idx + 1).padStart(2, '0')}`}
                    </p>
                    <h3 className="font-heading text-[18px] font-medium leading-snug text-[var(--color-ink)]">
                      {alt.name}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--color-hero-sub)]">
                      {alt.summary}
                    </p>
                  </div>
                  {alt.href ? (
                    <Link
                      href={alt.href}
                      className="font-mono-meta mt-4 inline-block border-t border-[var(--color-border)] pt-2.5 text-[10.5px] font-bold uppercase tracking-[0.09em] text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)]"
                    >
                      Inspect Alternative →
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {review.studyFinding ? <StudyFindingCard study={review.studyFinding} /> : null}

        {/* Final Verdict / Bottom Line */}
        <section
          id="bottom-line"
          aria-labelledby="bottom-line-heading"
          className="editorial-section-rule my-12 border-t border-[var(--color-border)] pt-6"
        >
          <p className="eyebrow mb-2">FINAL SINGLE-SKU VERDICT</p>
          <h2
            id="bottom-line-heading"
            className="font-heading text-[24px] font-medium text-[var(--color-ink)] sm:text-[29px]"
          >
            {review.bottomLine.heading}
          </h2>
          <div className="rich-text mt-4">
            {review.bottomLine.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </section>

        {/* Cluster Cross-Links (Parent Guide + 1v1 Compare + Evidence/Engineering Brief) */}
        <ClusterNavCards
          heading="EXPLORE THE COMPLETE PRODUCT CLUSTER"
          cards={clusterCards}
        />

        <FaqAccordionSection faqs={review.faqs} />

        <ShareArticleBar
          canonicalPath={`/reviews/${review.slug}`}
          title={review.title}
          label="SHARE THIS REVIEW"
        />
      </div>

      <div className="mt-14">
        <KeepReadingGrid cards={keepReading} />
      </div>
    </article>
  );
}
