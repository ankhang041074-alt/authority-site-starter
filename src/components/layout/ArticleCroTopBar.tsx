'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { siteConfig } from '@/data/site.config';
import type { SearchIndexEntry } from '@/data';
import {
  isPaidAdSearchOrSession,
  readStoredAttribution,
} from '@/lib/attribution';
import { BrandCrestMark } from '@/components/visuals/BrandCrestMark';
import { SearchCommandModal, SearchTriggerButton } from './SearchCommandModal';

interface ArticleCroTopBarProps {
  searchEntries?: SearchIndexEntry[];
}

function subscribePaidAdStore(onStoreChange: () => void): () => void {
  window.addEventListener('popstate', onStoreChange);
  window.addEventListener('storage', onStoreChange);
  window.addEventListener('ff-attribution-updated', onStoreChange);
  return () => {
    window.removeEventListener('popstate', onStoreChange);
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener('ff-attribution-updated', onStoreChange);
  };
}

function getServerPaidSnapshot(): boolean {
  return false;
}

/**
 * SMART EDITORIAL & PAID-CRO ARTICLE TOP BAR:
 * - Solid opaque #F7F6F2 canvas bar (zero scroll-through smudge) across /guides/[slug], /compare/[slug], /blog/[slug].
 * - Organic SEO readers & Brand Managers get clean minimal Search (Cmd+K) + Menu drawer access (Wirecutter style).
 * - Paid-ad traffic (gclid / wbraid / gbraid / msclkid in URL or session) automatically hides Search & Menu
 *   for distraction-free pre-lander focus.
 */
export function ArticleCroTopBar({ searchEntries }: ArticleCroTopBarProps = {}) {
  const pathname = usePathname();
  const getClientSnapshot = useCallback(() => {
    void pathname;
    const stored = readStoredAttribution();
    return isPaidAdSearchOrSession(window.location.search, stored);
  }, [pathname]);

  const isPaidAdMode = useSyncExternalStore(
    subscribePaidAdStore,
    getClientSnapshot,
    getServerPaidSnapshot,
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const drawerPanelRef = useRef<HTMLDivElement>(null);

  const activeDrawerOpen = !isPaidAdMode && drawerOpen;
  const activeSearchOpen = !isPaidAdMode && searchOpen;

  useEffect(() => {
    if (!activeDrawerOpen) return;
    const panel = drawerPanelRef.current;
    const focusables = panel?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    function handleTrapTab(e: KeyboardEvent) {
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    window.addEventListener('keydown', handleTrapTab);
    return () => window.removeEventListener('keydown', handleTrapTab);
  }, [activeDrawerOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (isPaidAdMode) return;
        e.preventDefault();
        setDrawerOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaidAdMode]);

  useEffect(() => {
    if (!activeDrawerOpen && !activeSearchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeDrawerOpen, activeSearchOpen]);

  return (
    <>
      <header
        data-nav-mode="distraction-free-cro"
        data-paid-ad-mode={isPaidAdMode ? 'true' : 'false'}
        className="cro-topbar sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--bg-canvas)]"
      >
        <div className="cro-topbar-inner frame-outer flex h-12 items-center justify-between gap-2 sm:h-14 sm:gap-4">
          <Link
            href="/"
            className="inline-flex min-w-0 items-center gap-2 text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <BrandCrestMark className="hidden h-5 w-5 shrink-0 sm:inline-block" />
            <span className="brand-wordmark font-heading truncate text-[16.5px] font-bold tracking-[0.06em] uppercase leading-none sm:text-[19px]">
              {siteConfig.wordmark}
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {!isPaidAdMode ? (
              <>
                <SearchTriggerButton
                  onClick={() => {
                    setDrawerOpen(false);
                    setSearchOpen(true);
                  }}
                />
                <button
                  type="button"
                  data-testid="article-menu-trigger"
                  onClick={() => {
                    setSearchOpen(false);
                    setDrawerOpen(true);
                  }}
                  aria-label="Open editorial sections drawer"
                  aria-expanded={activeDrawerOpen}
                  className="masthead-icon-btn font-mono-meta inline-flex h-9 items-center justify-center gap-1.5 border border-[var(--color-ink)] bg-[var(--bg-surface)] px-2.5 text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white sm:border-[var(--color-border)] sm:px-3 sm:hover:border-[var(--color-ink)]"
                >
                  <Menu className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  <span className="hidden md:inline">Menu</span>
                </button>
              </>
            ) : null}

            <a
              href="#newsletter"
              className="cro-topbar-cta font-mono-meta hidden items-center border border-[var(--color-ink)] bg-[var(--color-ink)] px-3.5 py-2 text-[11px] font-bold tracking-[0.1em] uppercase text-white transition-colors hover:opacity-90 lg:inline-flex"
            >
              {siteConfig.newsletterCtaLabel}
            </a>
          </div>
        </div>
      </header>

      {activeDrawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editorial Sections Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-black/60"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            ref={drawerPanelRef}
            className="dark-band-surface flex h-full w-full max-w-[400px] flex-col justify-between overflow-y-auto bg-[var(--bg-dark)] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <span className="brand-wordmark font-heading text-[20px] font-bold tracking-[0.08em] uppercase">
                  {siteConfig.wordmark}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation drawer"
                  className="masthead-icon-btn border border-white/30 p-2 text-white hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="eyebrow mt-6 mb-3">THE 4 PILLARS</p>
              <div className="divide-y divide-white/15 border-y border-white/15">
                {siteConfig.pillars.map((pillar) => (
                  <Link
                    key={pillar.slug}
                    href={`/topics/${pillar.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-baseline justify-between py-3 transition-colors hover:text-[var(--color-eyebrow-on-dark)]"
                  >
                    <span className="font-heading text-[22px] text-white">{pillar.name}</span>
                    <span className="font-mono-meta text-[12px] text-[var(--color-eyebrow-on-dark)]">
                      {pillar.indexNumber} →
                    </span>
                  </Link>
                ))}
              </div>

              <p className="eyebrow mt-6 mb-3">EDITORIAL DESKS &amp; CHARTER</p>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/guides"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  Buying Guides →
                </Link>
                <Link
                  href="/reviews"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  Reviews →
                </Link>
                <Link
                  href="/compare"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  Compare →
                </Link>
                <Link
                  href="/blog"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  Science Blog →
                </Link>
                <Link
                  href="/tools"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  Buyer Tools →
                </Link>
                <Link
                  href="/editorial-standards"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  How We Audit →
                </Link>
                <Link
                  href="/about"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  About Desks →
                </Link>
                <Link
                  href="/media-kit"
                  onClick={() => setDrawerOpen(false)}
                  className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[11.5px] uppercase tracking-[0.1em] hover:border-white"
                >
                  Media Kit →
                </Link>
              </div>
            </div>

            <div className="mt-6 border-t border-white/15 pt-5">
              <p className="font-mono-meta mb-3 text-[11px] uppercase tracking-[0.12em] text-white/60">
                {siteConfig.mastheadOriginLine}
              </p>
              <a
                href="#newsletter"
                onClick={() => setDrawerOpen(false)}
                className="btn-editorial-amber w-full"
              >
                {siteConfig.newsletterCtaLabel}
              </a>
            </div>
          </div>
        </div>
      ) : null}

      <SearchCommandModal
        key={activeSearchOpen ? 'article-search-open' : 'article-search-closed'}
        open={activeSearchOpen}
        onClose={() => setSearchOpen(false)}
        entries={searchEntries}
      />
    </>
  );
}
