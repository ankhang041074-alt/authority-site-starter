'use client';

import { Search } from 'lucide-react';
import { prefetchSearchIndex } from './SearchCommandModal';

interface HomeQuickSearchBarProps {
  totalProducts: number;
  totalGuides?: number;
}

const TRENDING_QUERIES = [
  'Shilajit Resin',
  '5g Creatine',
  'Binize CarPlay',
  'FLYWING GPS',
  'Friendship Lamp',
  'Wysong Epigen',
  'TrueSeaMoss',
  'Mineral SPF 50',
  'Magnesium',
] as const;

/**
 * Tactile Homepage Quick-Search Trigger + Trending Audit Chips:
 * - Dispatches `'sift:open-search'` to open the full 60+ entry `SearchCommandModal`
 *   without duplicating the masthead button's aria-label or adding extra modal instances.
 */
export function HomeQuickSearchBar({ totalProducts, totalGuides }: HomeQuickSearchBarProps) {
  function triggerSearch(query = '') {
    window.dispatchEvent(
      new CustomEvent<{ query: string }>('sift:open-search', {
        detail: { query },
      }),
    );
  }

  return (
    <div data-testid="home-quick-search" className="mt-6 max-w-[580px]">
      <button
        type="button"
        onClick={() => triggerSearch('')}
        onMouseEnter={prefetchSearchIndex}
        onFocus={prefetchSearchIndex}
        aria-label="Open quick product and specification search"
        className="flex w-full items-center justify-between gap-3 rounded-[4px] border border-[var(--color-border)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--color-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ink)]"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Search
            className="h-4 w-4 shrink-0 text-[var(--color-amber)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="truncate text-[14px] text-[var(--color-muted)]">
            Search {totalProducts}+ audited SKUs{totalGuides ? ` across ${totalGuides} guides` : ''}, COAs, CarPlay, GPS &amp; SPF specs…
          </span>
        </span>
        <kbd className="search-kbd font-mono-meta hidden shrink-0 border border-[var(--color-border)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10px] text-[var(--color-muted)] sm:inline-block">
          ⌘K
        </kbd>
      </button>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="font-mono-meta mr-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
          Popular:
        </span>
        {TRENDING_QUERIES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => triggerSearch(term)}
            onMouseEnter={prefetchSearchIndex}
            onFocus={prefetchSearchIndex}
            className="font-mono-meta rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
