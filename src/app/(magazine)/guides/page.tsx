import type { Metadata } from 'next';
import { getAllGuides, siteConfig, toUnifiedCardFromGuide } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildCollectionPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { PillarFilterArchive } from '@/components/archive/PillarFilterArchive';

const PAGE_TITLE = `Product Reviews & Buying Guides (2026) | ${siteConfig.name}`;
const PAGE_DESC =
  'Browse independent product reviews and buying guides across auto-tech, smart home, RC helicopters, pet food, and wellness—ranked by specs and cost.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/guides',
});

export default function GuidesArchivePage() {
  const cards = getAllGuides().map(toUnifiedCardFromGuide);
  const jsonLd = buildCollectionPageJsonLd({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/guides',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Buying Guides', path: '/guides' },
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
        eyebrow="COMPLETE INDEX · BUYING GUIDES"
        heading="Independent Buying Guides, Ranked by Specs & Real Value"
        description="Zero paid placements. Filter by research pillar below—every multi-department buying guide is indexed without pagination cutoff."
        cards={cards}
      />
    </>
  );
}
