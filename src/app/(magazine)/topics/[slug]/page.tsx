import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllBlogs,
  getAllComparisons,
  getAllGuides,
  getAllReviews,
  getPillarBySlug,
  siteConfig,
  toUnifiedCardFromBlog,
  toUnifiedCardFromCompare,
  toUnifiedCardFromGuide,
  toUnifiedCardFromReview,
} from '@/data';
import type { PillarSlug } from '@/types/editorial';
import { buildPageMetadata } from '@/lib/metadata';
import { buildCollectionPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';
import {
  BreadcrumbBar,
  formatEditorialDate,
} from '@/components/article/ArticleSharedBlocks';

interface TopicPageProps {
  params: Promise<{ slug: string }>;
}

const PILLAR_SEO_DESCRIPTIONS: Record<PillarSlug, string> = {
  sleep:
    'Auditing sleep supplements and evening protocols across elemental mineral doses, unbuffered amino-acid chelates, excipient purity, and PubMed trials.',
  beauty:
    'Auditing non-nano mineral sunscreens, barrier skincare, and UK IP44 LED bathroom mirrors by active specs, UKCA/FDA rules, and real ownership cost.',
  performance:
    'Auditing CarPlay AI boxes, 12V overlanding fridges, GPS rotorcraft, sea moss, Shilajit, pet nutrition, and electrolytes by COA, spec, and unit cost.',
  recovery:
    'Auditing low-EMF infrared sauna blankets, full-spectrum cabins, and 2.4 GHz connected Wi-Fi touch lamps across EMF disclosures, setup & warranties.',
};

export async function generateStaticParams() {
  return siteConfig.pillars.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: TopicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pillar = getPillarBySlug(slug);
  if (!pillar) return {};

  const seoTitle = `${pillar.name} Guides, Comparisons & Audits | ${siteConfig.name}`;
  const seoDesc = PILLAR_SEO_DESCRIPTIONS[pillar.slug];

  return buildPageMetadata({
    title: seoTitle,
    description: seoDesc,
    path: `/topics/${pillar.slug}`,
  });
}

export default async function TopicPillarPage({ params }: TopicPageProps) {
  const { slug } = await params;
  const pillar = getPillarBySlug(slug);
  if (!pillar) {
    notFound();
  }

  const pillarGuides = getAllGuides(pillar.slug).map(toUnifiedCardFromGuide);
  const pillarReviews = getAllReviews(pillar.slug).map(toUnifiedCardFromReview);
  const pillarComparisons = getAllComparisons(pillar.slug).map(
    toUnifiedCardFromCompare,
  );
  const pillarBlogs = getAllBlogs(pillar.slug).map(toUnifiedCardFromBlog);

  const seoTitle = `${pillar.name} Guides, Comparisons & Audits | ${siteConfig.name}`;
  const collectionSchema = buildCollectionPageJsonLd({
    title: seoTitle,
    description: PILLAR_SEO_DESCRIPTIONS[pillar.slug],
    path: `/topics/${pillar.slug}`,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: pillar.name, path: `/topics/${pillar.slug}` },
    ],
    items: [...pillarGuides, ...pillarReviews, ...pillarComparisons, ...pillarBlogs].map(
      (c) => ({
        title: c.title,
        path: c.href,
      }),
    ),
  });

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(collectionSchema) }}
      />

      <BreadcrumbBar
        items={[
          { label: 'Home', href: '/' },
          { label: `Pillar ${pillar.indexNumber} · ${pillar.name}` },
        ]}
      />

      <header className="editorial-section-bottom-rule border-b border-[var(--color-border)] pb-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="product-rank-badge font-mono-meta bg-[var(--color-amber)] px-2.5 py-1 text-[12px] font-bold text-white">
            PILLAR {pillar.indexNumber}
          </span>
          <span className="eyebrow">{pillar.editorialFocus}</span>
        </div>

        <h1 className="font-heading mt-4 text-[36px] font-medium leading-[1.06] text-[var(--color-ink)] sm:text-[52px]">
          {pillar.name} Buying Guides &amp; Spec Audits
        </h1>
        <p className="mt-4 max-w-[740px] text-[18px] leading-relaxed text-[var(--color-hero-sub)]">
          {pillar.description}
        </p>
      </header>

      {/* Tier 1: Flagship Buying Guides */}
      <section className="border-b border-[var(--color-border)] py-12">
        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <div>
            <p className="eyebrow">TIER 01 · FLAGSHIP BUYING GUIDES</p>
            <h2 className="font-heading mt-1 text-[26px] font-bold text-[var(--color-ink)] sm:text-[30px]">
              Ranked &amp; Specification-Audited Contenders
            </h2>
          </div>
          <span className="font-mono-meta shrink-0 whitespace-nowrap text-[11px] uppercase text-[var(--color-muted)]">
            {pillarGuides.length} Guide{pillarGuides.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid gap-7 md:grid-cols-2">
          {pillarGuides.map((card) => (
            <article
              key={card.href}
              className="topic-guide-card editorial-card flex h-full flex-col justify-between overflow-hidden bg-[var(--bg-surface)]"
            >
              <Link href={card.href} className="flex flex-1 flex-col">
                <div className="topic-card-media">
                  <EditorialArtwork
                    preset={card.artworkPreset}
                    imageUrl={card.imageUrl}
                    imageFit={card.imageFit}
                    imagePosition={card.imagePosition}
                    alt={card.title}
                    aspectClassName="topic-artwork-aspect aspect-[4/3]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="eyebrow mb-2 truncate !text-[10px]">{card.eyebrow}</p>
                  <div className="md:min-h-[56px]">
                    <h3 className="font-heading text-pretty text-[23px] font-semibold !leading-[1.22] text-[var(--color-ink)] hover:text-[var(--color-amber)] md:line-clamp-2">
                      {card.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-hero-sub)] md:line-clamp-3">
                    {card.sapo}
                  </p>
                </div>
              </Link>
              <div className="font-mono-meta truncate border-t border-[var(--color-border)] px-6 py-3.5 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                {card.authorName} · {card.readTimeMinutes}m · Updated {formatEditorialDate(card.updatedAt)}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Single-Product Reviews (when published in this pillar) */}
      {pillarReviews.length > 0 ? (
        <section className="border-b border-[var(--color-border)] py-12">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <div>
              <p className="eyebrow">SINGLE-PRODUCT REVIEWS · INDIVIDUAL SKUS</p>
              <h2 className="font-heading mt-1 text-[26px] font-bold text-[var(--color-ink)] sm:text-[30px]">
                Standalone Flagship Product Reviews
              </h2>
            </div>
            <span className="font-mono-meta shrink-0 whitespace-nowrap text-[11px] uppercase text-[var(--color-muted)]">
              {pillarReviews.length} Review{pillarReviews.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pillarReviews.map((card) => (
              <article
                key={card.href}
                className="editorial-card flex h-full flex-col justify-between overflow-hidden bg-[var(--bg-surface)] transition-colors hover:border-[var(--color-ink)]"
              >
                <Link href={card.href} className="flex flex-1 flex-col">
                  <EditorialArtwork
                    preset={card.artworkPreset}
                    imageUrl={card.imageUrl}
                    imageFit={card.imageFit}
                    alt={card.title}
                    aspectClassName="aspect-[4/3]"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <p className="eyebrow mb-2 truncate !text-[10px]">{card.eyebrow}</p>
                    <div className="md:min-h-[49px]">
                      <h3 className="font-heading text-pretty text-[20px] font-semibold !leading-[1.22] text-[var(--color-ink)] hover:text-[var(--color-amber)] md:line-clamp-2">
                        {card.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-hero-sub)] md:line-clamp-3">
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
        </section>
      ) : null}

      {/* Tier 2 & Tier 3 Split: Comparisons + Science */}
      <section className="grid gap-10 pt-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-1">TIER 02 · HEAD-TO-HEAD SHOWDOWNS</p>
          <h2 className="editorial-section-bottom-rule font-heading mb-6 border-b border-[var(--color-border)] pb-3 text-[25px] font-bold">
            Direct Formula &amp; Hardware Comparisons
          </h2>
          <div className="space-y-5">
            {pillarComparisons.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="editorial-story-link editorial-card block bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--color-ink)]"
              >
                <p className="eyebrow mb-1.5 truncate !text-[10px]">{card.eyebrow}</p>
                <h3 className="font-heading line-clamp-2 text-[21px] font-semibold leading-snug text-[var(--color-ink)]">
                  {card.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
                  {card.sapo}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow mb-1">TIER 03 · EVIDENCE &amp; MECHANISMS</p>
          <h2 className="editorial-section-bottom-rule font-heading mb-6 border-b border-[var(--color-border)] pb-3 text-[25px] font-bold">
            PubMed &amp; Materials Briefs
          </h2>
          <div className="space-y-5">
            {pillarBlogs.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="editorial-story-link editorial-card block bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--color-ink)]"
              >
                <p className="eyebrow mb-1.5 truncate !text-[10px]">{card.eyebrow}</p>
                <h3 className="font-heading line-clamp-2 text-[21px] font-semibold leading-snug text-[var(--color-ink)]">
                  {card.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
                  {card.sapo}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
