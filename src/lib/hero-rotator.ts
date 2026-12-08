import {
  PARTNER_LEDGER,
  type PartnerLedgerEntry,
} from '@/data/partners.registry';
import type { GuideArticle, GuideProductItem } from '@/types/editorial';

const SHOWCASE_PARTNER_ENTRIES = Object.values(PARTNER_LEDGER).filter(
  (entry) => entry.status === 'active' || entry.status === 'pre-audited',
);

export function resolveShowcasePartnerByUrl(
  url?: string,
): PartnerLedgerEntry | undefined {
  if (!url) return undefined;
  try {
    const hostname = new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
    return SHOWCASE_PARTNER_ENTRIES.find((entry) => {
      const domain = entry.domain.toLowerCase();
      return hostname === domain || hostname.endsWith(`.${domain}`);
    });
  } catch {
    return undefined;
  }
}

export function resolveGuideShowcasePartner(
  guide: Pick<GuideArticle, 'products' | 'editorsPickSpotlight'>,
  topProduct?: GuideProductItem,
): PartnerLedgerEntry | undefined {
  const spotlight =
    topProduct ??
    guide.products.find((p) => p.id === guide.editorsPickSpotlight.productId) ??
    guide.products[0];

  for (const cta of spotlight?.ctas ?? []) {
    const partner = resolveShowcasePartnerByUrl(cta.url);
    if (partner) return partner;
  }
  return undefined;
}

/**
 * Derives a concise, clean Homepage Hero Rotator tab label:
 * 1. For active/pre-audited partner guides, uses the canonical partner brand label from
 *    `PARTNER_LEDGER` (`heroTabLabel ?? brandName`, e.g. "Bathroom Deco", "Bodega Cooler",
 *    "BomeToys", "Friendship Lamps") — never concatenating artificial "Home"/"Gear"/"Auto" suffixes.
 * 2. For unpartnered multi-brand category roundups, returns a clean category label.
 * 3. Falls back cleanly to the spotlight product's brand name or pillar label.
 */
export function deriveHeroTabLabel(
  guide: Pick<
    GuideArticle,
    'slug' | 'pillar' | 'products' | 'editorsPickSpotlight'
  >,
  topProduct?: GuideProductItem,
): string {
  const spotlight =
    topProduct ??
    guide.products.find((p) => p.id === guide.editorsPickSpotlight.productId) ??
    guide.products[0];
  const partner = resolveGuideShowcasePartner(guide, spotlight);
  if (partner) {
    return (partner.heroTabLabel ?? partner.brandName).trim();
  }

  const slug = guide.slug.toLowerCase();
  if (slug.includes('sea-moss')) return 'Sea Moss';
  if (slug.includes('electrolyte')) return 'Electrolytes';
  if (guide.pillar === 'beauty') return 'Mineral SPF';
  if (guide.pillar === 'recovery') return 'Infrared';
  if (guide.pillar === 'sleep') return 'Sleep Mag';

  const brand = spotlight?.brand?.trim();
  if (brand) {
    return brand.length <= 18 ? brand : `${brand.slice(0, 17).trim()}…`;
  }

  return 'Featured';
}
