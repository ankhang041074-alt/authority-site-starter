import type { Metadata } from 'next';
import { getAllTools, siteConfig, toUnifiedCardFromTool } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildCollectionPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { PillarFilterArchive } from '@/components/archive/PillarFilterArchive';

const PAGE_TITLE = `Interactive Buyer Calculators & Checkers | ${siteConfig.name}`;
const PAGE_DESC =
  'Free no-signup buyer calculators and fitment checkers: 12V fridge battery & solar sizing, CarPlay AI box vehicle compatibility, and sea moss serving math.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/tools',
});

export default function ToolsArchivePage() {
  const cards = getAllTools().map(toUnifiedCardFromTool);
  const jsonLd = buildCollectionPageJsonLd({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/tools',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Buyer Tools', path: '/tools' },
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
        eyebrow="ZERO-SIGNUP ENGINEERING TOOLS · BUYER CALCULATORS & CHECKERS"
        heading="Interactive Buyer Calculators & Fitment Checkers"
        description="Free, instant pre-purchase calculators modeled on verified specs, OEM protocols, and unit-economics math—solve battery sizing, vehicle compatibility, and cost per serving before checkout."
        cards={cards}
      />
    </>
  );
}
