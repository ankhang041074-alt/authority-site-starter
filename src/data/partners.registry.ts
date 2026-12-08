import { siteConfig } from '@/data/site.config';
import type { AffiliateNetworkType } from '@/types/editorial';

/**
 * Extend this union with your own active Shopify partner keys when adding
 * real-time storefront markdown trackers (`liveDealTarget`).
 */
export type LiveDealMerchantKey = 'demo-partner';

export interface PartnerLiveDealConfig {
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
  slugs: string[];
}

export interface PartnerLedgerEntry {
  domain: string;
  brandName: string;
  /** Optional concise display override for Homepage Hero Rotator tab buttons. */
  heroTabLabel?: string;
  status: 'active' | 'pre-audited' | 'archived' | 'unpartnered';
  active: boolean;
  network: AffiliateNetworkType;
  refParam: string;
  subIdParam?: string;
  affiliateId?: string;
  goaffproSiteId?: number;
  commissionNote?: string;
  liveDealTarget?: PartnerLiveDealConfig;
}

const envDemoPartnerId = (
  process.env.NEXT_PUBLIC_DEMO_AFFILIATE_ID ||
  siteConfig.defaultAffiliateRef ||
  ''
).trim();

function unpartneredDirect(
  domain: string,
  brandName: string,
  network: AffiliateNetworkType = 'direct',
  refParam = 'ref',
): PartnerLedgerEntry {
  return {
    domain,
    brandName,
    status: 'unpartnered',
    active: false,
    network,
    refParam,
    subIdParam: 'sub_id',
  };
}

/**
 * Single Source of Truth Partner Ledger (`PARTNER_LEDGER`):
 * - ONLY merchants with `active: true` AND a verified `affiliateId` receive
 *   outbound referral query parameters (`?ref=`, `?click_id=`, `sub_id`).
 * - Always verify GoAffPro `loader.js` (`identifiers` vs `source_identifiers`)
 *   and `visit_id > 0` before setting `active: true`.
 * - Non-USD merchants (GBP/EUR/CAD) MUST omit `liveDealTarget`.
 * - Replace the demo entries below with your own approved partners during onboarding.
 */
export const PARTNER_LEDGER: Record<string, PartnerLedgerEntry> = {
  'apexflow-demo.example': {
    domain: 'apexflow-demo.example',
    brandName: 'ApexFlow Demo',
    heroTabLabel: 'ApexFlow',
    status: envDemoPartnerId ? 'active' : 'pre-audited',
    active: Boolean(envDemoPartnerId),
    network: 'goaffpro',
    refParam: 'ref',
    subIdParam: 'sub_id',
    affiliateId: envDemoPartnerId || undefined,
    commissionNote: 'Starter Demo Entry — Replace with your verified partner store',
  },
  'northridge-demo.example': unpartneredDirect(
    'northridge-demo.example',
    'NorthRidge Demo',
  ),
  'trailvolt-demo.example': unpartneredDirect(
    'trailvolt-demo.example',
    'TrailVolt Demo',
  ),
};
