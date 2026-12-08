'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import {
  formatProductDisplayName,
  stripLeadingBrand,
} from '@/lib/product-name';

export interface MobileJumpSectionItem {
  id: string;
  label: string;
}

interface ArticleMobileJumpBarProps {
  sections?: MobileJumpSectionItem[];
  productCount?: number;
  hasCompatibilityGate?: boolean;
  hasUnitLeaderboard?: boolean;
  hasHardwareMatrix?: boolean;
  hasCompetition?: boolean;
  hasStudyFinding?: boolean;
  hasFaqs?: boolean;
  isGearGuide?: boolean;
}

/**
 * STICKY MOBILE JUMP BAR (Below CRO Top Bar on <1024px):
 * - >= 34px touch target pills (`min-h-[34px]`)
 * - Live Scroll-Spy active highlight (`aria-current="location"`)
 * - Automatic horizontal scroll centering + right-edge fade shadow cue
 */
export function ArticleMobileJumpBar({
  sections,
  productCount = 0,
  hasCompatibilityGate = false,
  hasUnitLeaderboard = false,
  hasHardwareMatrix = false,
  hasCompetition = false,
  hasStudyFinding = true,
  hasFaqs = false,
  isGearGuide = false,
}: ArticleMobileJumpBarProps) {
  const resolvedSections = useMemo<MobileJumpSectionItem[]>(() => {
    if (sections && sections.length > 0) {
      return sections;
    }
    const useGearLabels = isGearGuide || hasHardwareMatrix;
    const items: MobileJumpSectionItem[] = [
      { id: 'short-version-heading', label: 'Winners' },
      { id: 'editorial-intro', label: 'Why Trust Us' },
    ];
    if (hasCompatibilityGate) items.push({ id: 'compatibility-gate', label: 'Compatibility' });
    items.push({ id: 'top-picks', label: `#1–#${productCount} Picks` });
    if (hasUnitLeaderboard) items.push({ id: 'unit-economics', label: '$/Dose Table' });
    if (hasHardwareMatrix) items.push({ id: 'hardware-matrix', label: 'Spec Matrix' });
    if (hasCompetition) items.push({ id: 'the-competition', label: 'Competition' });
    items.push({ id: 'the-ritual', label: useGearLabels ? 'Checklist' : 'Protocol' });
    if (hasStudyFinding) items.push({ id: 'clinical-evidence', label: 'PubMed' });
    if (hasFaqs) items.push({ id: 'faq', label: 'FAQ' });
    return items;
  }, [
    sections,
    productCount,
    hasCompatibilityGate,
    hasUnitLeaderboard,
    hasHardwareMatrix,
    hasCompetition,
    hasStudyFinding,
    hasFaqs,
    isGearGuide,
  ]);

  const [activeId, setActiveId] = useState<string>(
    resolvedSections[0]?.id ?? 'short-version-heading',
  );
  const [showLeftFade, setShowLeftFade] = useState<boolean>(false);
  const [showRightFade, setShowRightFade] = useState<boolean>(true);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const manualLockRef = useRef<string | null>(null);
  const lockTimerRef = useRef<number | null>(null);

  function selectMobileSection(id: string) {
    manualLockRef.current = id;
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = null;
      lockTimerRef.current = null;
    }, 750);
    setActiveId(id);
  }

  useEffect(() => {
    let ticking = false;

    function updateFadeState() {
      const el = scrollerRef.current;
      if (!el) return;
      setShowLeftFade(el.scrollLeft > 6);
      const canScrollMoreRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 6;
      setShowRightFade(canScrollMoreRight);
    }

    function updateActivePill() {
      ticking = false;
      const lockedId = manualLockRef.current;
      if (lockedId) {
        setActiveId((prev) => (prev === lockedId ? prev : lockedId));
        updateFadeState();
        return;
      }

      const threshold = 164;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      const effectiveThreshold = nearBottom
        ? Math.max(threshold, window.innerHeight * 0.45)
        : threshold;

      let current = resolvedSections[0]?.id ?? '';
      for (const sec of resolvedSections) {
        const node = document.getElementById(sec.id);
        if (!node) continue;
        if (node.getBoundingClientRect().top <= effectiveThreshold) {
          current = sec.id;
        }
      }
      if (current) {
        setActiveId((prev) => (prev === current ? prev : current));
      }
      updateFadeState();
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActivePill);
      }
    }

    const scroller = scrollerRef.current;
    updateActivePill();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    scroller?.addEventListener('scroll', updateFadeState, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      scroller?.removeEventListener('scroll', updateFadeState);
    };
  }, [resolvedSections]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
    const pill = scroller.querySelector<HTMLElement>(`a[href="#${activeId}"]`);
    if (!pill) return;
    const targetLeft =
      pill.offsetLeft - scroller.clientWidth / 2 + pill.offsetWidth / 2;
    scroller.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeId]);

  return (
    <nav
      data-testid="mobile-jump-bar"
      aria-label="Mobile Section Jump Bar"
      className="mobile-jump-bar sticky top-12 z-30 border-b border-[var(--color-border)] bg-[var(--bg-surface)] sm:top-14"
    >
      <div
        ref={scrollerRef}
        className="frame-outer no-scrollbar flex items-center gap-4 overflow-x-auto pr-9 whitespace-nowrap"
      >
        {resolvedSections.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={() => selectMobileSection(sec.id)}
              className={`mobile-jump-pill font-mono-meta inline-flex min-h-[38px] shrink-0 items-center border-b-2 px-0.5 py-2 text-[11px] uppercase tracking-[0.06em] transition-colors ${
                isActive
                  ? 'border-[var(--color-ink)] font-bold text-[var(--color-ink)]'
                  : 'border-transparent font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {sec.label}
            </a>
          );
        })}
      </div>

      {showLeftFade ? (
        <span
          data-testid="mobile-jump-fade-left"
          aria-hidden="true"
          className="mobile-jump-fade-left pointer-events-none absolute inset-y-0 left-0 w-9"
        />
      ) : null}

      {showRightFade ? (
        <span
          data-testid="mobile-jump-fade"
          aria-hidden="true"
          className="mobile-jump-fade-right pointer-events-none absolute inset-y-0 right-0 w-10"
        />
      ) : null}
    </nav>
  );
}

export interface StickyTocProductItem {
  id: string;
  rank: number;
  brand: string;
  name: string;
}

export interface StickyTocTopPick {
  brand: string;
  name: string;
  overallScore?: number;
  priceLine: string;
  couponCode?: string;
  ctaLabel: string;
  ctaUrl: string;
  refParam?: string;
  affiliateId?: string;
}

interface ArticleStickyTocProps {
  products: StickyTocProductItem[];
  topPick?: StickyTocTopPick;
  faqCount: number;
  isGearGuide: boolean;
  hasCompatibilityGate: boolean;
  hasStudyFinding: boolean;
  hasUnitLeaderboard: boolean;
  hasHardwareMatrix: boolean;
  hasCompetition?: boolean;
}

/**
 * STICKY LEFT TABLE OF CONTENTS (WITH SCROLL-SPY & ALL #1..#N PRODUCTS) + #1 WINNER QUICK-BUY RAIL:
 * Active on Desktop >= 1024px across all Flagship Buying Guides.
 * Accepts trimmed serializable props so RSC payloads never duplicate full guide prose.
 */
export function ArticleStickyToc({
  products,
  topPick,
  faqCount,
  isGearGuide,
  hasCompatibilityGate,
  hasStudyFinding,
  hasUnitLeaderboard,
  hasHardwareMatrix,
  hasCompetition = false,
}: ArticleStickyTocProps) {
  const trackedIds = useMemo(() => {
    const ids = ['short-version-heading', 'editorial-intro'];
    if (hasCompatibilityGate) ids.push('compatibility-gate');
    ids.push('top-picks', ...products.map((p) => `product-${p.id}`));
    if (hasUnitLeaderboard) ids.push('unit-economics');
    if (hasHardwareMatrix) ids.push('hardware-matrix');
    if (hasCompetition) ids.push('the-competition');
    ids.push('the-ritual');
    if (hasStudyFinding) ids.push('clinical-evidence');
    if (faqCount > 0) ids.push('faq');
    return ids;
  }, [
    products,
    faqCount,
    hasCompatibilityGate,
    hasUnitLeaderboard,
    hasHardwareMatrix,
    hasCompetition,
    hasStudyFinding,
  ]);

  const [activeId, setActiveId] = useState<string>('short-version-heading');
  const railRef = useRef<HTMLElement>(null);
  const manualLockRef = useRef<string | null>(null);
  const lockTimerRef = useRef<number | null>(null);

  function selectDesktopSection(id: string) {
    manualLockRef.current = id;
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = null;
      lockTimerRef.current = null;
    }, 750);
    setActiveId(id);
  }

  useEffect(() => {
    let ticking = false;

    function updateActiveSection() {
      ticking = false;
      const lockedId = manualLockRef.current;
      if (lockedId) {
        setActiveId((prev) => (prev === lockedId ? prev : lockedId));
        return;
      }

      const threshold = 160;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      const effectiveThreshold = nearBottom
        ? Math.max(threshold, window.innerHeight * 0.45)
        : threshold;

      let current = trackedIds[0] ?? 'short-version-heading';

      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= effectiveThreshold) {
          current = id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveSection);
      }
    }

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [trackedIds]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || rail.scrollHeight <= rail.clientHeight) return;
    const activeLink = rail.querySelector<HTMLElement>(`a[href="#${activeId}"]`);
    if (!activeLink) return;
    const railRect = rail.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (linkRect.top < railRect.top + 16) {
      rail.scrollTop -= railRect.top + 16 - linkRect.top;
    } else if (linkRect.bottom > railRect.bottom - 16) {
      rail.scrollTop += linkRect.bottom - (railRect.bottom - 16);
    }
  }, [activeId]);

  const isTopPicksGroupActive =
    activeId === 'top-picks' || activeId.startsWith('product-');

  let tocSeq = 2;
  const gateIdx = hasCompatibilityGate ? String(++tocSeq).padStart(2, '0') : null;
  const reviewsIdx = String(++tocSeq).padStart(2, '0');
  const unitIdx = hasUnitLeaderboard ? String(++tocSeq).padStart(2, '0') : null;
  const matrixIdx = hasHardwareMatrix ? String(++tocSeq).padStart(2, '0') : null;
  const compIdx = hasCompetition ? String(++tocSeq).padStart(2, '0') : null;
  const ritualIdx = String(++tocSeq).padStart(2, '0');
  const evidenceIdx = hasStudyFinding ? String(++tocSeq).padStart(2, '0') : null;
  const faqIdx = faqCount > 0 ? String(++tocSeq).padStart(2, '0') : null;

  function navItemClass(isActive: boolean) {
    return `toc-nav-link block border-l-2 py-0.5 pl-2.5 text-[12.5px] leading-snug transition-colors ${
      isActive
        ? 'border-[var(--color-ink)] font-semibold text-[var(--color-ink)]'
        : 'border-transparent font-normal text-[var(--color-muted)] hover:text-[var(--color-ink)]'
    }`;
  }

  return (
    <aside
      ref={railRef}
      aria-label="Article Table of Contents and Top Pick"
      className="article-toc-rail space-y-3.5"
    >
      <nav
        aria-label="In This Audit"
        className="toc-rail-nav editorial-card bg-[var(--bg-surface)] p-3.5"
      >
        <p className="eyebrow mb-2.5 !text-[10px]">ON THIS PAGE</p>
        <ul className="space-y-1.5">
          <li>
            <a
              href="#short-version-heading"
              aria-current={activeId === 'short-version-heading' ? 'location' : undefined}
              onClick={() => selectDesktopSection('short-version-heading')}
              className={navItemClass(activeId === 'short-version-heading')}
            >
              01 · Our Top Picks
            </a>
          </li>
          <li>
            <a
              href="#editorial-intro"
              aria-current={activeId === 'editorial-intro' ? 'location' : undefined}
              onClick={() => selectDesktopSection('editorial-intro')}
              className={navItemClass(activeId === 'editorial-intro')}
            >
              02 · Why Trust Us
            </a>
          </li>
          {gateIdx ? (
            <li>
              <a
                href="#compatibility-gate"
                aria-current={activeId === 'compatibility-gate' ? 'location' : undefined}
                onClick={() => selectDesktopSection('compatibility-gate')}
                className={navItemClass(activeId === 'compatibility-gate')}
              >
                {gateIdx} · Compatibility Gate
              </a>
            </li>
          ) : null}
          <li>
            <a
              href="#top-picks"
              aria-current={activeId === 'top-picks' ? 'location' : undefined}
              onClick={() => selectDesktopSection('top-picks')}
              className={navItemClass(isTopPicksGroupActive)}
            >
              {reviewsIdx} · Reviews (#1–#{products.length})
            </a>
            <ul className="mt-1 ml-2.5 space-y-0.5 border-l border-[var(--color-border)] pl-2">
              {products.map((p) => {
                const prodAnchor = `product-${p.id}`;
                const isProdActive = activeId === prodAnchor;
                const compactTocName = stripLeadingBrand(p.brand, p.name)
                  .replace(/\s*\([^)]*\)\s*/g, ' ')
                  .replace(/\s+[—–]\s+.+$/, '')
                  .replace(/\s+/g, ' ')
                  .trim();
                return (
                  <li key={p.id}>
                    <a
                      href={`#${prodAnchor}`}
                      aria-current={isProdActive ? 'location' : undefined}
                      onClick={() => selectDesktopSection(prodAnchor)}
                      title={`#${p.rank} ${formatProductDisplayName(p.brand, p.name, ' — ')}`}
                      className={`font-mono-meta block truncate py-0.5 text-[10.5px] transition-colors ${
                        isProdActive
                          ? 'font-bold text-[var(--color-ink)]'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      #{p.rank} {compactTocName}
                    </a>
                  </li>
                );
              })}
            </ul>
          </li>
          {unitIdx ? (
            <li>
              <a
                href="#unit-economics"
                aria-current={activeId === 'unit-economics' ? 'location' : undefined}
                onClick={() => selectDesktopSection('unit-economics')}
                className={navItemClass(activeId === 'unit-economics')}
              >
                {unitIdx} · Cost Leaderboard
              </a>
            </li>
          ) : null}
          {matrixIdx ? (
            <li>
              <a
                href="#hardware-matrix"
                aria-current={activeId === 'hardware-matrix' ? 'location' : undefined}
                onClick={() => selectDesktopSection('hardware-matrix')}
                className={navItemClass(activeId === 'hardware-matrix')}
              >
                {matrixIdx} · Spec Matrix
              </a>
            </li>
          ) : null}
          {compIdx ? (
            <li>
              <a
                href="#the-competition"
                aria-current={activeId === 'the-competition' ? 'location' : undefined}
                onClick={() => selectDesktopSection('the-competition')}
                className={navItemClass(activeId === 'the-competition')}
              >
                {compIdx} · The Competition
              </a>
            </li>
          ) : null}
          <li>
            <a
              href="#the-ritual"
              aria-current={activeId === 'the-ritual' ? 'location' : undefined}
              onClick={() => selectDesktopSection('the-ritual')}
              className={navItemClass(activeId === 'the-ritual')}
            >
              {ritualIdx} · {isGearGuide || hasHardwareMatrix ? 'Field Checklist' : 'Protocol'}
            </a>
          </li>
          {evidenceIdx ? (
            <li>
              <a
                href="#clinical-evidence"
                aria-current={activeId === 'clinical-evidence' ? 'location' : undefined}
                onClick={() => selectDesktopSection('clinical-evidence')}
                className={navItemClass(activeId === 'clinical-evidence')}
              >
                {evidenceIdx} · PubMed Evidence
              </a>
            </li>
          ) : null}
          {faqIdx ? (
            <li>
              <a
                href="#faq"
                aria-current={activeId === 'faq' ? 'location' : undefined}
                onClick={() => selectDesktopSection('faq')}
                className={navItemClass(activeId === 'faq')}
              >
                {faqIdx} · FAQ ({faqCount})
              </a>
            </li>
          ) : null}
        </ul>
      </nav>

      {/* Persistent #1 Winner Attribution Box */}
      {topPick ? (
        <div className="sticky-winner-box editorial-card bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="eyebrow !text-[10px] !text-[var(--color-amber)]">OUR TOP PICK</span>
            {typeof topPick.overallScore === 'number' ? (
              <>
                <span className="sr-only">{' — '}</span>
                <span className="font-mono-meta text-[11px] font-bold text-[var(--color-ink)]">
                  {`${topPick.overallScore.toFixed(1)}/10`}
                </span>
              </>
            ) : null}
          </div>
          <p className="font-heading mt-1 text-[15px] font-medium leading-snug text-[var(--color-ink)]">
            {formatProductDisplayName(topPick.brand, topPick.name)}
          </p>
          <p className="font-mono-meta mt-1 text-[10.5px] text-[var(--color-muted)]">
            {topPick.priceLine}
          </p>
          {topPick.couponCode ? (
            <p className="font-mono-meta mt-1 text-[10.5px] font-bold text-[var(--color-amber)]">
              {`CODE: ${topPick.couponCode}`}
            </p>
          ) : null}
          <a
            href={topPick.ctaUrl}
            target="_blank"
            rel={AFFILIATE_REL}
            referrerPolicy={AFFILIATE_REFERRER_POLICY}
            data-ref-param={topPick.refParam}
            data-ref-id={topPick.affiliateId}
            className="btn-editorial-amber btn-buy-cta mt-2.5 w-full !px-3 !py-2 !text-[11.5px]"
          >
            {topPick.ctaLabel}
          </a>
        </div>
      ) : null}
    </aside>
  );
}
