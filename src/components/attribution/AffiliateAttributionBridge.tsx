'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  enrichAffiliateHref,
  extractAttributionFromSearch,
  readStoredAttribution,
  storeAttributionSession,
  type AttributionPayload,
} from '@/lib/attribution';

function decorateAnchorElement(
  anchor: HTMLAnchorElement,
  payload: AttributionPayload | null,
): void {
  const rawHref = anchor.getAttribute('href');
  if (!rawHref || !rawHref.startsWith('http')) return;
  const updated = enrichAffiliateHref(rawHref, payload, {
    refParam: anchor.dataset.refParam,
    affiliateId: anchor.dataset.refId,
  });
  if (updated !== rawHref) {
    anchor.setAttribute('href', updated);
  }
}

/**
 * <AffiliateAttributionBridge />
 * Zero-UI Client Component (~1.2 KB) that:
 * 1. Captures gclid / wbraid / gbraid / msclkid / sub_id from landing URL into sessionStorage.
 * 2. Enriches active approved `PARTNER_REGISTRY` `a[rel*="sponsored"]` links across SPA navigations
 *    with `sub_id=<click_id>` while keeping unpartnered comparison retail links 100% clean.
 */
export function AffiliateAttributionBridge() {
  const pathname = usePathname();

  useEffect(() => {
    const fromUrl = extractAttributionFromSearch(window.location.search);
    if (fromUrl) {
      storeAttributionSession(fromUrl);
    }

    const activePayload = fromUrl ?? readStoredAttribution();
    const sponsoredLinks = document.querySelectorAll<HTMLAnchorElement>('a[rel*="sponsored"]');
    sponsoredLinks.forEach((anchor) => decorateAnchorElement(anchor, activePayload));

    function handlePointerOrClick(e: Event) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>('a[rel*="sponsored"]');
      if (!anchor) return;
      const latestPayload =
        extractAttributionFromSearch(window.location.search) ?? readStoredAttribution();
      decorateAnchorElement(anchor, latestPayload);
    }

    document.addEventListener('pointerdown', handlePointerOrClick, { passive: true });
    document.addEventListener('click', handlePointerOrClick, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerOrClick);
      document.removeEventListener('click', handlePointerOrClick);
    };
  }, [pathname]);

  return null;
}
