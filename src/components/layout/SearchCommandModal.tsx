'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { withBasePath } from '@/data/site.config';
import type { SearchIndexEntry } from '@/data';

let cachedSearchEntries: SearchIndexEntry[] | null = null;
let inflightSearchPromise: Promise<SearchIndexEntry[] | null> | null = null;

function loadSearchIndex(): Promise<SearchIndexEntry[] | null> {
  if (cachedSearchEntries) {
    return Promise.resolve(cachedSearchEntries);
  }
  if (!inflightSearchPromise) {
    inflightSearchPromise = fetch(withBasePath('/search-index.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Invalid search index payload');
        }
        cachedSearchEntries = data as SearchIndexEntry[];
        return cachedSearchEntries;
      })
      .catch(() => {
        inflightSearchPromise = null;
        return null;
      });
  }
  return inflightSearchPromise;
}

export function prefetchSearchIndex(): void {
  if (typeof window === 'undefined' || cachedSearchEntries || inflightSearchPromise) {
    return;
  }
  void loadSearchIndex();
}

interface SearchTriggerButtonProps {
  onClick: () => void;
}

export function SearchTriggerButton({ onClick }: SearchTriggerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={prefetchSearchIndex}
      onFocus={prefetchSearchIndex}
      aria-label="Search guides, comparisons, and audited products"
      className="search-trigger-btn font-mono-meta inline-flex h-9 w-9 items-center justify-center gap-2 border border-[var(--color-ink)] bg-[var(--bg-surface)] p-0 text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white sm:h-9 sm:w-auto sm:border-[var(--color-border)] sm:px-3 sm:py-1.5 sm:hover:border-[var(--color-ink)] sm:hover:bg-[var(--bg-surface)] sm:hover:text-[var(--color-ink)]"
    >
      <Search className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.75} />
      <span className="hidden sm:inline">Search</span>
      <kbd className="search-kbd hidden border border-[var(--color-border)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10px] text-[var(--color-muted)] sm:inline-block">
        ⌘K
      </kbd>
    </button>
  );
}

interface SearchCommandModalProps {
  open: boolean;
  onClose: () => void;
  entries?: SearchIndexEntry[];
  initialQuery?: string;
}

export function SearchCommandModal({
  open,
  onClose,
  entries,
  initialQuery = '',
}: SearchCommandModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [loadedEntries, setLoadedEntries] = useState<SearchIndexEntry[] | null>(
    () => entries ?? cachedSearchEntries,
  );
  const [loadError, setLoadError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const isLoading = open && !entries && loadedEntries === null && !loadError;

  const handleDismiss = useCallback(() => {
    setQuery('');
    setLoadError(false);
    onClose();
  }, [onClose]);

  const handleRetry = useCallback(() => {
    setLoadError(false);
    setRetryToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    if (!entries && loadedEntries === null) {
      void loadSearchIndex().then((data) => {
        if (cancelled) return;
        if (data === null) {
          setLoadError(true);
        } else {
          setLoadError(false);
          setLoadedEntries(data);
        }
      });
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 15);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, entries, loadedEntries, retryToken]);

  const results = useMemo(() => {
    const activeEntries = entries ?? loadedEntries ?? [];
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return activeEntries.slice(0, 8);
    }
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return activeEntries
      .filter((item) => tokens.every((token) => item.keywords.includes(token)))
      .sort((a, b) => {
        const aTitle = a.title.toLowerCase();
        const bTitle = b.title.toLowerCase();
        const aTitleHits = tokens.filter((t) => aTitle.includes(t)).length;
        const bTitleHits = tokens.filter((t) => bTitle.includes(t)).length;
        return bTitleHits - aTitleHits;
      })
      .slice(0, 14);
  }, [entries, loadedEntries, query]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Editorial Search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-16 sm:pt-24"
      onClick={handleDismiss}
    >
      <div
        className="search-modal-panel w-full max-w-[680px] overflow-hidden bg-[var(--bg-canvas)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--color-border)] bg-[var(--bg-surface)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--color-amber)]" strokeWidth={2} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Binize CarPlay, FLYWING GPS, sea moss, mineral SPF, magnesium..."
            className="w-full bg-transparent text-[16px] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close search dialog"
            className="search-esc-btn font-mono-meta inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center gap-1 border border-[var(--color-border)] px-2 py-1 text-[11px] uppercase text-[var(--color-muted)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
          >
            <span className="search-esc-label hidden sm:inline">ESC</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[62vh] divide-y divide-[var(--color-border)] overflow-y-auto">
          {isLoading ? (
            <div className="p-8 text-center">
              <p className="font-mono-meta text-[12px] uppercase tracking-[0.14em] text-[var(--color-muted)]">
                Loading search index…
              </p>
            </div>
          ) : loadError && !entries && loadedEntries === null ? (
            <div className="p-8 text-center">
              <p className="font-mono-meta text-[12px] uppercase tracking-[0.14em] text-[var(--color-muted)]">
                Unable to load search index. Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="font-mono-meta mt-4 inline-flex items-center justify-center border border-[var(--color-ink)] bg-[var(--bg-surface)] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white"
              >
                Retry Search Index
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-mono-meta text-[12px] uppercase tracking-[0.14em] text-[var(--color-muted)]">
                No matching guides or audited products for &ldquo;{query}&rdquo;
              </p>
            </div>
          ) : (
            results.map((item) => (
              <Link
                key={`${item.kind}-${item.href}`}
                href={item.href}
                onClick={handleDismiss}
                className="block px-5 py-3.5 transition-colors hover:bg-[var(--bg-surface)]"
              >
                <p className="eyebrow mb-1 truncate !text-[10px]">{item.badge}</p>
                <p className="font-heading text-[18px] font-semibold leading-snug text-[var(--color-ink)]">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-1 text-[13px] text-[var(--color-muted)]">
                  {item.subtitle}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
