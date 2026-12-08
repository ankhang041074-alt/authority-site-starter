import { buildMerchantAffiliateUrl } from '@/data/affiliate-links.helper';
import {
  PARTNER_LEDGER,
  type LiveDealMerchantKey,
} from '@/data/partners.registry';
import { resolvePartnerEntry } from '@/lib/attribution';
import type { GuideProductItem } from '@/types/editorial';

export interface LiveStorefrontDeal {
  merchantKey: LiveDealMerchantKey;
  brandName: string;
  productTitle: string;
  productUrl: string;
  guideHref: string;
  imageUrl: string;
  refParam?: string;
  affiliateId?: string;
  singlePriceFormatted: string;
  singleCompareAtFormatted: string;
  singleDiscountPct: number;
  maxDiscountPct: number;
  maxVariantTitle: string;
  maxPriceFormatted: string;
  maxCompareAtFormatted: string;
  readerCouponCode?: string;
  readerCouponLabel?: string;
  checkedAtIso: string;
}

interface ShopifyProductVariant {
  title?: string;
  price?: number;
  compare_at_price?: number | null;
  available?: boolean;
}

interface ShopifyProductPayload {
  title?: string;
  variants?: ShopifyProductVariant[];
}

export interface LiveDealTargetConfig {
  merchantKey: LiveDealMerchantKey;
  brandName: string;
  productTitle: string;
  jsonUrl: string;
  pdpUrl: string;
  guideHref?: string;
  imageUrl?: string;
  minDiscountPct: number;
  readerCouponCode?: string;
  readerCouponLabel?: string;
}

const LIVE_DEAL_TARGETS: Partial<Record<LiveDealMerchantKey, LiveDealTargetConfig>> = {};
const ACTIVE_LIVE_DEAL_MERCHANTS: LiveDealMerchantKey[] = [];
const SLUG_TO_MERCHANT: Record<string, LiveDealMerchantKey> = {};

for (const entry of Object.values(PARTNER_LEDGER)) {
  const cfg = entry.liveDealTarget;
  if (!cfg) continue;
  LIVE_DEAL_TARGETS[cfg.merchantKey] = {
    merchantKey: cfg.merchantKey,
    brandName: cfg.brandName,
    productTitle: cfg.productTitle,
    jsonUrl: cfg.jsonUrl,
    pdpUrl: cfg.pdpUrl,
    guideHref: cfg.guideHref,
    imageUrl: cfg.imageUrl,
    minDiscountPct: cfg.minDiscountPct,
    readerCouponCode: cfg.readerCouponCode,
    readerCouponLabel: cfg.readerCouponLabel,
  };
  if (entry.active) {
    ACTIVE_LIVE_DEAL_MERCHANTS.push(cfg.merchantKey);
    for (const slug of cfg.slugs) {
      SLUG_TO_MERCHANT[slug] = cfg.merchantKey;
    }
  }
}

function formatUsdFromCents(cents: number): string {
  const dollars = cents / 100;
  return `$${dollars.toFixed(2)}`;
}

export function resolveLiveDealMerchantForSlug(
  slug: string,
): LiveDealMerchantKey | null {
  return SLUG_TO_MERCHANT[slug] ?? null;
}

/**
 * Pure parser for Shopify `/products/<handle>.js` payloads.
 * Returns `null` whenever no active in-stock variant has a valid compare-at markdown
 * within [minDiscountPct, 80%], ensuring the deal widget auto-hides the moment a sale ends.
 */
export function parseShopifyLiveDeal(
  payload: ShopifyProductPayload,
  target: LiveDealTargetConfig,
  checkedAtIso = new Date().toISOString(),
): LiveStorefrontDeal | null {
  const variants = Array.isArray(payload.variants) ? payload.variants : [];
  const discounted = variants.flatMap((v) => {
    if (v.available === false) return [];
    if (typeof v.price !== 'number' || v.price <= 0) return [];
    if (typeof v.compare_at_price !== 'number' || v.compare_at_price <= v.price) {
      return [];
    }
    const pct = Math.round((1 - v.price / v.compare_at_price) * 100);
    if (pct < target.minDiscountPct || pct > 80) {
      return [];
    }
    return [
      {
        title: (v.title || 'Standard').trim(),
        price: v.price,
        compareAt: v.compare_at_price,
        discountPct: pct,
      },
    ];
  });

  if (discounted.length === 0) {
    return null;
  }

  const single = discounted[0];
  const best = discounted.reduce((acc, item) =>
    item.discountPct > acc.discountPct ? item : acc,
  );

  const fallbackTarget = LIVE_DEAL_TARGETS[target.merchantKey];
  const partner = resolvePartnerEntry(new URL(target.pdpUrl).hostname);

  return {
    merchantKey: target.merchantKey,
    brandName: target.brandName,
    productTitle: target.productTitle,
    productUrl: buildMerchantAffiliateUrl(target.pdpUrl),
    guideHref: target.guideHref ?? fallbackTarget?.guideHref ?? '/guides',
    imageUrl: target.imageUrl ?? fallbackTarget?.imageUrl ?? '/og-editorial.png',
    refParam: partner.active ? partner.refParam : undefined,
    affiliateId: partner.active ? partner.affiliateId : undefined,
    singlePriceFormatted: formatUsdFromCents(single.price),
    singleCompareAtFormatted: formatUsdFromCents(single.compareAt),
    singleDiscountPct: single.discountPct,
    maxDiscountPct: best.discountPct,
    maxVariantTitle: best.title,
    maxPriceFormatted: formatUsdFromCents(best.price),
    maxCompareAtFormatted: formatUsdFromCents(best.compareAt),
    readerCouponCode: target.readerCouponCode ?? fallbackTarget?.readerCouponCode,
    readerCouponLabel: target.readerCouponLabel ?? fallbackTarget?.readerCouponLabel,
    checkedAtIso,
  };
}

async function fetchDealForMerchant(
  merchantKey: LiveDealMerchantKey,
): Promise<LiveStorefrontDeal | null> {
  if (!ACTIVE_LIVE_DEAL_MERCHANTS.includes(merchantKey)) {
    return null;
  }
  const target = LIVE_DEAL_TARGETS[merchantKey];
  if (!target) {
    return null;
  }

  try {
    const res = await fetch(target.jsonUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SiftStandardPriceVerifier/1.0)',
        Accept: 'application/json',
        Cookie: 'cart_currency=USD; localization=US',
      },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(3500),
    });

    if (!res.ok) {
      return null;
    }

    const payload = (await res.json()) as ShopifyProductPayload;
    return parseShopifyLiveDeal(payload, target);
  } catch {
    return null;
  }
}

/**
 * Server-side ISR live storefront markdown verifier (`revalidate: 900` = 15-min refresh).
 * Zero CLS and zero client waterfall; returns `null` cleanly if a sale ends or endpoint times out.
 */
export async function fetchLiveStorefrontDealForSlug(
  slug: string,
): Promise<LiveStorefrontDeal | null> {
  const merchantKey = resolveLiveDealMerchantForSlug(slug);
  if (!merchantKey) {
    return null;
  }
  return fetchDealForMerchant(merchantKey);
}

function normalizeProductDealKey(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = parsed.pathname.replace(/\/+$/, '').toLowerCase();
    return `${host}${pathname}`;
  } catch {
    return null;
  }
}

/**
 * Ensures a single-SKU review page only surfaces a merchant's live markdown banner
 * when the banner's destination PDP matches one of the reviewed SKU's own CTAs
 * (prevents e.g. displaying a Bell 412 $859.80 markdown banner on an FW450L V3 review).
 */
export function doesLiveDealMatchProduct(
  deal: Pick<LiveStorefrontDeal, 'productUrl'>,
  product: Pick<GuideProductItem, 'ctas'>,
): boolean {
  const dealKey = normalizeProductDealKey(deal.productUrl);
  if (!dealKey) return false;
  return product.ctas.some((cta) => normalizeProductDealKey(cta.url) === dealKey);
}

export async function fetchLiveStorefrontDealForReview(
  guideSlug: string,
  product: Pick<GuideProductItem, 'ctas'>,
): Promise<LiveStorefrontDeal | null> {
  const deal = await fetchLiveStorefrontDealForSlug(guideSlug);
  if (!deal || !doesLiveDealMatchProduct(deal, product)) {
    return null;
  }
  return deal;
}

/**
 * Fetches all currently active storefront markdowns across verified active direct partners
 * in `PARTNER_LEDGER` for the Homepage Live Price-Tracker strip (`revalidate = 900`).
 */
export async function fetchAllActiveStorefrontDeals(): Promise<LiveStorefrontDeal[]> {
  const results = await Promise.all(
    ACTIVE_LIVE_DEAL_MERCHANTS.map((merchantKey) => fetchDealForMerchant(merchantKey)),
  );
  return results
    .filter((item): item is LiveStorefrontDeal => item !== null)
    .sort((a, b) => b.maxDiscountPct - a.maxDiscountPct);
}
