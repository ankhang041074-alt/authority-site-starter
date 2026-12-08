import {
  getBlogBySlug,
  getComparisonBySlug,
  getGuideBySlug,
  getReviewBySlug,
  getToolBySlug,
} from '@/data';
import type { EditorialVertical } from '@/types/editorial';

export interface ClusterNavCardItem {
  badge: string;
  title: string;
  description: string;
  href: string;
  ctaText: string;
}

export interface ClusterLinkSource {
  guideSlug?: string;
  compareSlug?: string;
  blogSlug?: string;
  toolSlug?: string;
  reviewSlugs?: string[];
  extraCompareSlugs?: string[];
  extraBlogSlugs?: string[];
}

/**
 * Resolves all primary and expansion cluster links (`reviewSlugs[]`, `extraCompareSlugs[]`,
 * `extraBlogSlugs[]`) into deduplicated HTML cards, never self-linking to `currentHref`.
 */
export function buildClusterNavCardList(
  links: ClusterLinkSource,
  currentHref: string,
  vertical: EditorialVertical,
  fallbackParentReviewSlugs?: string[],
): ClusterNavCardItem[] {
  const cards: ClusterNavCardItem[] = [];
  const seen = new Set<string>([currentHref]);

  const pushUnique = (card: ClusterNavCardItem) => {
    if (seen.has(card.href)) return;
    seen.add(card.href);
    cards.push(card);
  };

  if (links.guideSlug) {
    const parentGuide = getGuideBySlug(links.guideSlug);
    if (parentGuide) {
      pushUnique({
        badge: 'PARENT LINEUP GUIDE · ALL MODELS RANKED',
        title: parentGuide.title,
        description: parentGuide.sapo,
        href: `/guides/${parentGuide.slug}`,
        ctaText: 'Read Full Buying Guide',
      });
    }
  }

  const resolvedToolSlug =
    links.toolSlug ??
    (links.guideSlug ? getGuideBySlug(links.guideSlug)?.clusterLinks.toolSlug : undefined);
  if (resolvedToolSlug) {
    const tool = getToolBySlug(resolvedToolSlug);
    if (tool) {
      pushUnique({
        badge: 'FREE INTERACTIVE CALCULATOR',
        title: tool.title,
        description: tool.sapo,
        href: `/tools/${tool.slug}`,
        ctaText: 'Open Free Calculator',
      });
    }
  }

  const allReviewSlugs = [
    ...(links.reviewSlugs ?? []),
    ...(links.reviewSlugs && links.reviewSlugs.length > 0
      ? []
      : (fallbackParentReviewSlugs ?? [])),
  ];
  for (const rSlug of allReviewSlugs) {
    const rev = getReviewBySlug(rSlug);
    if (rev) {
      pushUnique({
        badge: 'SINGLE-SKU REVIEW',
        title: rev.title,
        description: rev.sapo,
        href: `/reviews/${rev.slug}`,
        ctaText: 'Read Single-SKU Review',
      });
    }
  }

  const allCompareSlugs = [
    ...(links.compareSlug ? [links.compareSlug] : []),
    ...(links.extraCompareSlugs ?? []),
  ];
  for (const cSlug of allCompareSlugs) {
    const cmp = getComparisonBySlug(cSlug);
    if (cmp) {
      pushUnique({
        badge: 'HEAD-TO-HEAD COMPARISON',
        title: cmp.title,
        description: cmp.sapo,
        href: `/compare/${cmp.slug}`,
        ctaText: 'Compare Side-by-Side',
      });
    }
  }

  const allBlogSlugs = [
    ...(links.blogSlug ? [links.blogSlug] : []),
    ...(links.extraBlogSlugs ?? []),
  ];
  for (const bSlug of allBlogSlugs) {
    const blg = getBlogBySlug(bSlug);
    if (blg) {
      pushUnique({
        badge:
          vertical === 'gear'
            ? 'ENGINEERING & TECHNICAL BRIEF'
            : 'CLINICAL & EVIDENCE EXPLAINER',
        title: blg.title,
        description: blg.sapo,
        href: `/blog/${blg.slug}`,
        ctaText:
          vertical === 'gear'
            ? 'Read the Engineering Breakdown'
            : 'Read Clinical Deep Dive',
      });
    }
  }

  return cards;
}
