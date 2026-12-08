import { resolvePartnerEntry } from '@/lib/attribution';
import type {
  ComputedUnitEconomicsRow,
  GuideArticle,
  GuideProductItem,
  MerchantCTA,
} from '@/types/editorial';

/**
 * Google Search Central & FTC 16 CFR Part 255 Outbound Attribution Attributes:
 * - `rel="sponsored noopener"` declares commercial affiliate intent while preserving
 *   cross-origin referrer headers for partner analytics verification.
 * - `referrerPolicy="strict-origin-when-cross-origin"` passes clean publisher origin.
 */
export const AFFILIATE_REL = 'sponsored noopener';
export const AFFILIATE_REFERRER_POLICY = 'strict-origin-when-cross-origin' as const;

export function buildMerchantAffiliateUrl(
  baseUrl: string,
  options?: {
    active?: boolean;
    refParam?: string;
    affiliateId?: string;
  },
): string {
  try {
    const parsed = new URL(baseUrl);
    const partner = resolvePartnerEntry(parsed.hostname);
    const explicitAffiliateId = options?.affiliateId?.trim() || '';
    const isPartnerActive =
      typeof options?.active === 'boolean'
        ? options.active && Boolean(explicitAffiliateId || partner.affiliateId)
        : Boolean(explicitAffiliateId) || (partner.active && Boolean(partner.affiliateId));

    if (!isPartnerActive) {
      return parsed.toString();
    }

    const refParam = options?.refParam?.trim() || partner.refParam;
    const affiliateId = explicitAffiliateId || partner.affiliateId || '';
    if (refParam && affiliateId && !parsed.searchParams.has(refParam)) {
      parsed.searchParams.set(refParam, affiliateId);
    }
    return parsed.toString();
  } catch {
    return baseUrl;
  }
}

export function goaffproCta(
  url: string,
  options?: {
    label?: string;
    primary?: boolean;
    priceHint?: string;
    refParam?: string;
    affiliateId?: string;
  },
): MerchantCTA {
  let resolvedNetwork: MerchantCTA['network'] = 'direct';
  try {
    const partner = resolvePartnerEntry(new URL(url).hostname);
    resolvedNetwork = partner.active ? partner.network : 'direct';
  } catch {
    resolvedNetwork = 'direct';
  }

  return {
    label: options?.label ?? 'Check Price at Official Store',
    url: buildMerchantAffiliateUrl(url, {
      refParam: options?.refParam,
      affiliateId: options?.affiliateId,
    }),
    network: resolvedNetwork,
    primary: options?.primary ?? true,
    priceHint: options?.priceHint,
    refParam: options?.refParam,
    affiliateId: options?.affiliateId,
  };
}

export function levantaAmazonCta(
  url: string,
  options?: {
    label?: string;
    primary?: boolean;
    priceHint?: string;
  },
): MerchantCTA {
  return {
    label: options?.label ?? 'Check Price at Amazon →',
    url,
    network: 'levanta',
    primary: options?.primary ?? false,
    priceHint: options?.priceHint,
  };
}

export function retailerCta(
  merchantName: string,
  url: string,
  options?: {
    label?: string;
    network?: MerchantCTA['network'];
    primary?: boolean;
    priceHint?: string;
    refParam?: string;
    affiliateId?: string;
  },
): MerchantCTA {
  return {
    label: options?.label ?? `Check Price at ${merchantName} →`,
    url: buildMerchantAffiliateUrl(url, {
      refParam: options?.refParam,
      affiliateId: options?.affiliateId,
    }),
    network: options?.network ?? 'direct',
    primary: options?.primary ?? false,
    priceHint: options?.priceHint,
    refParam: options?.refParam,
    affiliateId: options?.affiliateId,
  };
}

/**
 * Computes unit cost per serving / dose for a consumable product.
 */
export function calculateProductUnitCost(product: GuideProductItem): {
  costPerServing: number | null;
  monthlyCost: number | null;
  formattedUnitCost: string | null;
} {
  if (
    typeof product.servingsPerContainer !== 'number' ||
    product.servingsPerContainer <= 0
  ) {
    return {
      costPerServing: null,
      monthlyCost: null,
      formattedUnitCost: product.durableOwnershipNote ?? null,
    };
  }

  const rawUnit = product.price / product.servingsPerContainer;
  const costPerServing = Math.round(rawUnit * 100) / 100;
  const unitLabel = product.servingUnitLabel ?? 'serving';
  const servingsPerDay = product.servingsPerDay ?? 1;
  const monthlyCost =
    servingsPerDay > 0
      ? Math.round(rawUnit * servingsPerDay * 30 * 100) / 100
      : null;

  return {
    costPerServing,
    monthlyCost,
    formattedUnitCost: `$${costPerServing.toFixed(2)} / ${unitLabel}`,
  };
}

/**
 * Determines whether a guide displays the Cost-per-Dose Unit Economics Leaderboard:
 * - Enabled by default for 'consumable' guides with >= 2 products carrying servingsPerContainer
 * - Hidden by default for 'durable' hardware guides
 */
export function shouldShowUnitEconomicsLeaderboard(guide: GuideArticle): boolean {
  if (typeof guide.showUnitEconomicsLeaderboard === 'boolean') {
    return guide.showUnitEconomicsLeaderboard;
  }
  if (guide.guideType === 'durable') {
    return false;
  }
  const eligibleCount = guide.products.filter(
    (p) => typeof p.servingsPerContainer === 'number' && p.servingsPerContainer > 0,
  ).length;
  return eligibleCount >= 2;
}

/**
 * Builds the sorted Unit Economics Leaderboard rows.
 */
export function computeUnitEconomicsLeaderboard(
  guide: GuideArticle,
): ComputedUnitEconomicsRow[] {
  if (!shouldShowUnitEconomicsLeaderboard(guide)) {
    return [];
  }

  const isLineupMatrix = guide.leaderboardMode === 'lineup-matrix';

  const rows = guide.products
    .filter(
      (p) =>
        typeof p.servingsPerContainer === 'number' &&
        p.servingsPerContainer > 0 &&
        p.ctas.length > 0,
    )
    .map((p) => {
      const { costPerServing, monthlyCost } = calculateProductUnitCost(p);
      const primaryCta = p.ctas.find((c) => c.primary) ?? p.ctas[0];
      return {
        productId: p.id,
        rank: p.rank,
        brand: p.brand,
        name: p.name,
        bestForBadge: p.bestForBadge,
        formatRoleLabel: p.formatRoleLabel,
        containerPrice: p.price,
        subscriptionPrice: p.subscriptionPrice,
        subscriptionNote: p.subscriptionNote,
        servingsPerContainer: p.servingsPerContainer!,
        servingUnitLabel: p.servingUnitLabel ?? 'serving',
        costPerServing: costPerServing ?? 0,
        monthlyCost,
        verdictType: p.verdictType,
        primaryCta,
        isLowestUnitCost: false,
      };
    })
    .sort((a, b) =>
      isLineupMatrix ? a.rank - b.rank : a.costPerServing - b.costPerServing,
    );

  if (!isLineupMatrix && rows.length > 0) {
    const primaryEligible = rows.filter((r) => r.verdictType !== 'Skip as primary.');
    const pool = primaryEligible.length > 0 ? primaryEligible : rows;
    const minCost = Math.min(...pool.map((r) => r.costPerServing));
    for (const row of pool) {
      if (row.costPerServing === minCost) {
        row.isLowestUnitCost = true;
      }
    }
  }

  return rows;
}
