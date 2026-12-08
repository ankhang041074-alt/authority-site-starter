import type { Metadata } from 'next';
import { getAllReviews, siteConfig, toUnifiedCardFromReview } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildCollectionPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { PillarFilterArchive } from '@/components/archive/PillarFilterArchive';

const PAGE_TITLE = `Single-Product Reviews (2026) | ${siteConfig.name}`;
const PAGE_DESC =
  'Standalone single-product reviews auditing COAs, ingredient panels, vehicle fitment, Wi-Fi specs, warranties, and real bundle or dose pricing.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/reviews',
});

export default function ReviewsArchivePage() {
  const cards = getAllReviews().map(toUnifiedCardFromReview);
  const jsonLd = buildCollectionPageJsonLd({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/reviews',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Reviews', path: '/reviews' },
    ],
    items: cards.map((c) => ({ title: c.title, path: c.href })),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <PillarFilterArchive
        eyebrow="COMPLETE INDEX · SINGLE-PRODUCT REVIEWS"
        heading="Standalone Single-SKU Reviews, Scored on Specs & True Value"
        description="In-depth individual product audits covering lab COAs, physical labels, hardware compatibility gates, alternatives, and checkout math—zero paid placements."
        cards={cards}
      />
    </>
  );
}
