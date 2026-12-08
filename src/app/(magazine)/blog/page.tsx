import type { Metadata } from 'next';
import { getAllBlogs, siteConfig, toUnifiedCardFromBlog } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildCollectionPageJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { PillarFilterArchive } from '@/components/archive/PillarFilterArchive';

const PAGE_TITLE = `Research, Fitment & Buyer Guides | ${siteConfig.name}`;
const PAGE_DESC =
  'Plain-English buyer research covering clinical PubMed trials, CarPlay & Wi-Fi setup guides, heavy-metal lab checks, and pet food ingredient science.';

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/blog',
});

export default function BlogArchivePage() {
  const cards = getAllBlogs().map(toUnifiedCardFromBlog);
  const jsonLd = buildCollectionPageJsonLd({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: '/blog',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Science & Mechanisms', path: '/blog' },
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
        eyebrow="COMPLETE INDEX · BUYER RESEARCH & EVIDENCE"
        heading="Buyer Guides, Setup Walkthroughs & Evidence Explainers"
        description="Plain-English pre-purchase guides, hardware setup walkthroughs, and peer-reviewed evidence explainers with zero mid-article sales pitches."
        cards={cards}
      />
    </>
  );
}
