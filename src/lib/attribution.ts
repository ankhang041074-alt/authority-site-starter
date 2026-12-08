import { PARTNER_LEDGER } from '@/data/partners.registry';
import type { AffiliateNetworkType } from '@/types/editorial';

export const ATTRIBUTION_STORAGE_KEY = 'ff_affiliate_click_attribution_v1';

/**
 * Paid-search click parameters captured on our editorial landing pages
 * for distraction-free article top-bar mode and active-partner sub-ID attribution.
 */
export const PAID_AD_CLICK_PARAMS = [
  'gclid',
  'wbraid',
  'gbraid',
  'msclkid',
] as const;

export const CAPTURED_CLICK_ID_PARAMS = [
  ...PAID_AD_CLICK_PARAMS,
  'sub_id',
] as const;

const AD_PARAMS_TO_STRIP_ON_OUTBOUND = [
  'gclid',
  'wbraid',
  'gbraid',
  'msclkid',
  'fbclid',
] as const;

export interface AttributionPayload {
  clickId: string;
  sourceParam: string;
  capturedAt: number;
}

/**
 * In-memory tab fallback for Safari Private Browsing / sandboxed WebViews
 * where `window.sessionStorage.setItem` throws `QuotaExceededError` or `SecurityError`.
 */
let memoryAttributionFallback: AttributionPayload | null = null;

export function readStoredAttribution(): AttributionPayload | null {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AttributionPayload>;
        if (typeof parsed.clickId === 'string' && parsed.clickId.length > 0) {
          const valid: AttributionPayload = {
            clickId: parsed.clickId,
            sourceParam:
              typeof parsed.sourceParam === 'string' ? parsed.sourceParam : 'gclid',
            capturedAt:
              typeof parsed.capturedAt === 'number' ? parsed.capturedAt : Date.now(),
          };
          memoryAttributionFallback = valid;
          return valid;
        }
      }
    } catch {
      // Fall back to in-memory tab payload when sessionStorage is blocked
    }
  }
  return memoryAttributionFallback;
}

export function storeAttributionSession(payload: AttributionPayload): void {
  memoryAttributionFallback = payload;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Keep in-memory fallback active when sessionStorage throws QuotaExceededError
    }
    window.dispatchEvent(new Event('ff-attribution-updated'));
  }
}

export function clearMemoryAttributionForTests(): void {
  memoryAttributionFallback = null;
}

export interface PartnerRegistryEntry {
  active: boolean;
  network: AffiliateNetworkType;
  refParam: string;
  subIdParam?: string;
  affiliateId?: string;
}

/**
 * Explicit Partner Registry derived from centralized `PARTNER_LEDGER`:
 * - ONLY merchants with `active: true` AND a configured `affiliateId` receive referral
 *   or `sub_id` query parameters.
 * - Unpartnered & pre-audited merchants (`active: false`) always resolve to
 *   100% clean canonical retail PDP URLs with zero placeholder `?ref=` or `?om_mmc=` tags.
 */
export const PARTNER_REGISTRY: Record<string, PartnerRegistryEntry> = Object.fromEntries(
  Object.entries(PARTNER_LEDGER).map(([domain, entry]) => [
    domain,
    {
      active: entry.active,
      network: entry.network,
      refParam: entry.refParam,
      subIdParam: entry.subIdParam,
      affiliateId: entry.affiliateId,
    },
  ]),
);

function sanitizeClickId(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 180) return null;
  if (!/^[A-Za-z0-9._:-]+$/.test(trimmed)) return null;
  return trimmed;
}

export function extractAttributionFromSearch(search: string): AttributionPayload | null {
  const params = new URLSearchParams(search);
  for (const key of CAPTURED_CLICK_ID_PARAMS) {
    const clean = sanitizeClickId(params.get(key));
    if (clean) {
      return {
        clickId: clean,
        sourceParam: key,
        capturedAt: Date.now(),
      };
    }
  }
  return null;
}

export function isPaidAdSearchOrSession(
  search: string,
  storedPayload?: AttributionPayload | null,
): boolean {
  const params = new URLSearchParams(search);
  for (const key of PAID_AD_CLICK_PARAMS) {
    if (sanitizeClickId(params.get(key))) {
      return true;
    }
  }
  if (
    storedPayload?.clickId &&
    (PAID_AD_CLICK_PARAMS as readonly string[]).includes(storedPayload.sourceParam)
  ) {
    return true;
  }
  return false;
}

export function resolvePartnerEntry(hostname: string): PartnerRegistryEntry {
  const normalized = hostname.replace(/^www\./i, '').toLowerCase();
  return (
    PARTNER_REGISTRY[normalized] ?? {
      active: false,
      network: 'direct',
      refParam: 'ref',
      subIdParam: 'sub_id',
    }
  );
}

export function enrichAffiliateHref(
  rawHref: string,
  payload: AttributionPayload | null,
  options?: {
    active?: boolean;
    refParam?: string | null;
    affiliateId?: string | null;
  },
): string {
  if (!rawHref || !rawHref.startsWith('http')) {
    return rawHref;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawHref);
  } catch {
    return rawHref;
  }

  for (const adParam of AD_PARAMS_TO_STRIP_ON_OUTBOUND) {
    parsed.searchParams.delete(adParam);
  }

  const partner = resolvePartnerEntry(parsed.hostname);
  const explicitAffiliateId = options?.affiliateId?.trim() || '';
  const isPartnerActive =
    typeof options?.active === 'boolean'
      ? options.active && Boolean(explicitAffiliateId || partner.affiliateId)
      : Boolean(explicitAffiliateId) || (partner.active && Boolean(partner.affiliateId));

  if (!isPartnerActive) {
    return parsed.toString();
  }

  const effectiveRefParam = options?.refParam?.trim() || partner.refParam;
  const effectiveAffiliateId = explicitAffiliateId || partner.affiliateId || '';

  if (effectiveRefParam && effectiveAffiliateId) {
    if (effectiveRefParam !== 'ref' && parsed.searchParams.has('ref')) {
      parsed.searchParams.delete('ref');
    }
    if (explicitAffiliateId || !parsed.searchParams.has(effectiveRefParam)) {
      parsed.searchParams.set(effectiveRefParam, effectiveAffiliateId);
    }
  }

  if (payload?.clickId) {
    const subIdParam = partner.subIdParam ?? 'sub_id';
    parsed.searchParams.set(subIdParam, payload.clickId);
  }

  return parsed.toString();
}
