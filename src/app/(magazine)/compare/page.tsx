import type { Metadata } from 'next';
import { getAllComparisons, siteConfig, toUnifiedCardFromCompare } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildCollectionPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { PillarFilterArchive } from '@/components/archive/PillarFilterArchive';

const PAGE_TITLE = `Side-by-Side Product Comparisons | ${siteConfig.name}`;
const PAGE_DESC =
  'Side-by-side product comparisons covering specs, vehicle fitment, heavy-metal lab sheets, warranties, and real ownership value across top picks.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/compare',
});

export default function CompareArchivePage() {
  const cards = getAllComparisons().map(toUnifiedCardFromCompare);
  const jsonLd = buildCollectionPageJsonLd({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/compare',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Comparisons', path: '/compare' },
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
        eyebrow="COMPLETE INDEX · HEAD-TO-HEAD COMPARISONS"
        heading="Side-by-Side Comparisons, Decided by Specs & Value"
        description="Direct comparisons across technical specs, compatibility gates, heavy-metal lab checks, warranties, and real ownership value."
        cards={cards}
      />
    </>
  );
}
