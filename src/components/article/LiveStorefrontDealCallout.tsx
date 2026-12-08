import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import type { LiveStorefrontDeal } from '@/lib/live-deals';

interface LiveStorefrontDealCalloutProps {
  deal: LiveStorefrontDeal | null;
  className?: string;
}

/**
 * Wirecutter Deals Desk–style verified storefront markdown strip.
 * - Renders `null` automatically whenever the merchant's live Shopify JSON shows zero active discount.
 * - Zero fake urgency countdowns; displays exact truthful single-unit vs. multi-pack savings.
 */
export function LiveStorefrontDealCallout({
  deal,
  className = '',
}: LiveStorefrontDealCalloutProps) {
  if (!deal) {
    return null;
  }

  const hasHigherBundleTier = deal.maxDiscountPct > deal.singleDiscountPct;

  return (
    <aside
      data-testid="live-storefront-deal"
      aria-label={`Live verified markdown at ${deal.brandName}`}
      className={`border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-amber)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5 sm:py-3.5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <div className="min-w-0">
          <p className="font-mono-meta flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--color-amber)]">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-amber)]"
            />
            STOREFRONT PRICE CHECK
          </p>

          <p className="mt-1 text-[13.5px] leading-[1.45] text-[var(--color-ink)] sm:text-[14.5px]">
            {hasHigherBundleTier ? (
              <>
                <strong className="font-semibold">
                  {deal.brandName} Active Offer: Up to {deal.maxDiscountPct}% Off Multi-Packs
                </strong>{' '}
                — {deal.productTitle} is currently{' '}
                <strong className="font-semibold">{deal.singlePriceFormatted}</strong>{' '}
                ({deal.singleDiscountPct}% off {deal.singleCompareAtFormatted} listed comparison price) or{' '}
                <strong className="font-semibold">{deal.maxPriceFormatted}</strong> for{' '}
                {deal.maxVariantTitle} ({deal.maxDiscountPct}% off {deal.maxCompareAtFormatted}).
              </>
            ) : (
              <>
                <strong className="font-semibold">
                  {deal.brandName} Active Markdown: {deal.singleDiscountPct}% Off Direct Store
                </strong>{' '}
                — {deal.productTitle} is currently{' '}
                <strong className="font-semibold">{deal.singlePriceFormatted}</strong>{' '}
                (down from {deal.singleCompareAtFormatted} listed comparison price).
              </>
            )}
          </p>

          <p className="font-mono-meta mt-1 text-[10px] text-[var(--color-muted)]">
            Prices come from the brand’s product listing. Check the final total at checkout.
          </p>
        </div>

        <a
          href={deal.productUrl}
          target="_blank"
          rel={AFFILIATE_REL}
          referrerPolicy={AFFILIATE_REFERRER_POLICY}
          data-ref-param={deal.refParam}
          data-ref-id={deal.affiliateId}
          className="btn-editorial-amber inline-flex w-full shrink-0 items-center justify-center !px-3.5 !py-2 !text-[12px] sm:w-auto"
        >
          {`Shop Live Deal at ${deal.brandName} →`}
        </a>
      </div>
    </aside>
  );
}
