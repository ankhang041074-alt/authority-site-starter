'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { siteConfig } from '@/data/site.config';
import type { SearchIndexEntry } from '@/data';
import { BrandCrestMark } from '@/components/visuals/BrandCrestMark';
import { SearchCommandModal, SearchTriggerButton } from './SearchCommandModal';

interface MagazineMastheadProps {
  searchEntries?: SearchIndexEntry[];
}

export function MagazineMasthead({ searchEntries }: MagazineMastheadProps = {}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [initialSearchQuery, setInitialSearchQuery] = useState('');
  const drawerPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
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
  }, [drawerOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    }
    function handleCustomOpenSearch(e: Event) {
      const detail = (e as CustomEvent<{ query?: string }>).detail;
      setDrawerOpen(false);
      setInitialSearchQuery(typeof detail?.query === 'string' ? detail.query : '');
      setSearchOpen(true);
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('sift:open-search', handleCustomOpenSearch);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('sift:open-search', handleCustomOpenSearch);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen && !searchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen, searchOpen]);

  function openSearchModal() {
    setDrawerOpen(false);
    setInitialSearchQuery('');
    setSearchOpen(true);
  }

  return (
    <>
      <header
        data-nav-mode="magazine-masthead"
        className="sticky top-0 z-40 border-b border-[var(--color-ink)] bg-[var(--bg-canvas)]"
      >
        {/* Tier 1: Origin Tagline | Wordmark | Get The Ritualist */}
        <div className="border-b border-[var(--color-border)]">
          <div className="frame-outer flex h-14 items-center justify-between gap-2 sm:h-16 sm:gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <div className="hidden min-w-0 lg:block">
              <span className="font-mono-meta block truncate text-[10.5px] tracking-[0.08em] uppercase text-[var(--color-muted)] xl:text-[11px] xl:tracking-[0.12em]">
                <span className="xl:hidden">Spec &amp; Unit-Cost Desk · Est. 2026</span>
                {' '}
                <span className="hidden xl:inline">{siteConfig.mastheadOriginLine}</span>
              </span>
            </div>

            <Link
              href="/"
              className="brand-wordmark font-heading inline-flex min-w-0 items-center gap-2 text-[18px] font-bold tracking-[0.05em] uppercase text-[var(--color-ink)] sm:gap-2.5 sm:text-[26px] sm:tracking-[0.06em] lg:justify-self-center lg:text-[28px]"
            >
              <BrandCrestMark className="h-5 w-5 shrink-0 sm:h-6 sm:w-6 lg:h-7 lg:w-7" />
              <span className="truncate">{siteConfig.wordmark}</span>
            </Link>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5 lg:justify-self-end">
              <a
                href="#newsletter"
                className="masthead-cta font-mono-meta hidden whitespace-nowrap border border-[var(--color-ink)] bg-[var(--color-ink)] px-3.5 py-2 text-[11px] font-bold tracking-[0.12em] uppercase text-white transition-colors hover:border-[var(--color-amber)] hover:bg-[var(--color-amber)] sm:inline-flex"
              >
                {siteConfig.newsletterCtaLabel}
              </a>

              <div className="lg:hidden">
                <SearchTriggerButton onClick={openSearchModal} />
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation drawer"
                aria-expanded={drawerOpen}
                className="masthead-icon-btn inline-flex h-9 w-9 items-center justify-center border border-[var(--color-ink)] bg-[var(--bg-surface)] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Tier 2: 4 Pillars | Guides | Reviews | Compare | Science | Search Cmd+K */}
        <nav aria-label="Primary Editorial Navigation" className="hidden lg:block">
          <div className="frame-outer flex h-11 items-center justify-between gap-3 xl:gap-6">
            <div className="flex min-w-0 items-center gap-3 xl:gap-4">
              {siteConfig.pillars.map((pillar) => (
                <Link
                  key={pillar.slug}
                  href={`/topics/${pillar.slug}`}
                  className="font-mono-meta whitespace-nowrap text-[11px] tracking-[0.09em] uppercase text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)] xl:text-[12px] xl:tracking-[0.13em]"
                >
                  <span className="mr-1 text-[10px] text-[var(--color-muted)] xl:mr-1.5">
                    {pillar.indexNumber}
                  </span>
                  {pillar.name}
                </Link>
              ))}

              <span className="h-3.5 w-[1px] shrink-0 bg-[var(--color-border)]" aria-hidden="true" />

              <Link
                href="/guides"
                className="font-mono-meta whitespace-nowrap text-[11px] font-bold tracking-[0.09em] uppercase text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)] xl:text-[12px] xl:tracking-[0.13em]"
              >
                Guides
              </Link>
              <Link
                href="/reviews"
                className="font-mono-meta whitespace-nowrap text-[11px] tracking-[0.09em] uppercase text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)] xl:text-[12px] xl:tracking-[0.13em]"
              >
                Reviews
              </Link>
              <Link
                href="/compare"
                className="font-mono-meta whitespace-nowrap text-[11px] tracking-[0.09em] uppercase text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)] xl:text-[12px] xl:tracking-[0.13em]"
              >
                Compare
              </Link>
              <Link
                href="/blog"
                className="font-mono-meta whitespace-nowrap text-[11px] tracking-[0.09em] uppercase text-[var(--color-ink)] transition-colors hover:text-[var(--color-amber)] xl:text-[12px] xl:tracking-[0.13em]"
              >
                Science
              </Link>
              <Link
                href="/tools"
                className="font-mono-meta hidden whitespace-nowrap text-[11px] font-bold tracking-[0.09em] uppercase text-[var(--color-amber)] transition-colors hover:text-[var(--color-ink)] xl:inline xl:text-[12px] xl:tracking-[0.13em]"
              >
                Tools
              </Link>
            </div>

            <div className="shrink-0">
              <SearchTriggerButton onClick={openSearchModal} />
            </div>
          </div>
        </nav>
      </header>

      {/* Rendered outside <header> so backdrop-filter never traps position: fixed */}
      {drawerOpen ? (
        <div
          ref={drawerPanelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="dark-band-surface fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[var(--bg-dark)] p-6 text-white lg:hidden"
        >
          <div>
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <span className="brand-wordmark font-heading text-[22px] font-bold tracking-[0.08em] uppercase">
                {siteConfig.wordmark}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation drawer"
                className="masthead-icon-btn border border-white/30 p-2 text-white"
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
                  className="flex items-baseline justify-between py-3.5"
                >
                  <span className="font-heading text-[24px] text-white">{pillar.name}</span>
                  <span className="font-mono-meta text-[12px] text-[var(--color-eyebrow-on-dark)]">
                    {pillar.indexNumber} →
                  </span>
                </Link>
              ))}
            </div>

            <p className="eyebrow mt-6 mb-3">EDITORIAL DESKS</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/guides"
                onClick={() => setDrawerOpen(false)}
                className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[12px] uppercase tracking-[0.12em]"
              >
                Buying Guides →
              </Link>
              <Link
                href="/reviews"
                onClick={() => setDrawerOpen(false)}
                className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[12px] uppercase tracking-[0.12em]"
              >
                Reviews →
              </Link>
              <Link
                href="/compare"
                onClick={() => setDrawerOpen(false)}
                className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[12px] uppercase tracking-[0.12em]"
              >
                Compare →
              </Link>
              <Link
                href="/blog"
                onClick={() => setDrawerOpen(false)}
                className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[12px] uppercase tracking-[0.12em]"
              >
                Science Blog →
              </Link>
              <Link
                href="/tools"
                onClick={() => setDrawerOpen(false)}
                className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[12px] uppercase tracking-[0.12em]"
              >
                Buyer Tools →
              </Link>
              <Link
                href="/editorial-standards"
                onClick={() => setDrawerOpen(false)}
                className="drawer-desk-pill font-mono-meta border border-white/25 px-3 py-2.5 text-[12px] uppercase tracking-[0.12em]"
              >
                How We Audit →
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
      ) : null}

      <SearchCommandModal
        key={searchOpen ? `search-open-${initialSearchQuery}` : 'search-closed'}
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false);
          setInitialSearchQuery('');
        }}
        entries={searchEntries}
        initialQuery={initialSearchQuery}
      />
    </>
  );
}
