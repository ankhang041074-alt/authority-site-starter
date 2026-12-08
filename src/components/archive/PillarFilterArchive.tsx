'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/data/site.config';
import type { PillarSlug, UnifiedEditorialCard } from '@/types/editorial';
import { formatEditorialDate } from '@/components/article/ArticleSharedBlocks';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';

interface PillarFilterArchiveProps {
  eyebrow: string;
  heading: string;
  description: string;
  cards: UnifiedEditorialCard[];
}

const PILLAR_CHANGE_EVENT = 'fieldformula:pillar-filter-change';
const VALID_PILLARS = new Set<string>(siteConfig.pillars.map((p) => p.slug));

function subscribeToPillarQuery(callback: () => void): () => void {
  window.addEventListener('popstate', callback);
  window.addEventListener(PILLAR_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(PILLAR_CHANGE_EVENT, callback);
  };
}

function getClientPillarSnapshot(): 'all' | PillarSlug {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('pillar')?.toLowerCase() ?? '';
  return VALID_PILLARS.has(raw) ? (raw as PillarSlug) : 'all';
}

function getServerPillarSnapshot(): 'all' | PillarSlug {
  return 'all';
}

export function PillarFilterArchive({
  eyebrow,
  heading,
  description,
  cards,
}: PillarFilterArchiveProps) {
  const activePillar = useSyncExternalStore(
    subscribeToPillarQuery,
    getClientPillarSnapshot,
    getServerPillarSnapshot,
  );

  const selectPillar = useCallback((next: 'all' | PillarSlug) => {
    const url = new URL(window.location.href);
    if (next === 'all') {
      url.searchParams.delete('pillar');
    } else {
      url.searchParams.set('pillar', next);
    }
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new Event(PILLAR_CHANGE_EVENT));
  }, []);

  const filteredCards = useMemo(() => {
    if (activePillar === 'all') {
      return cards;
    }
    return cards.filter((c) => c.pillar === activePillar);
  }, [activePillar, cards]);

  return (
    <div className="frame-outer py-12 sm:py-16">
      <div className="editorial-section-bottom-rule border-b border-[var(--color-border)] pb-8">
        <p className="eyebrow mb-3">{eyebrow}</p>
        <h1 className="font-heading max-w-[780px] text-[36px] font-medium leading-[1.08] text-[var(--color-ink)] sm:text-[52px]">
          {heading}
        </h1>
        <p className="mt-4 max-w-[680px] text-[18px] leading-relaxed text-[var(--color-hero-sub)]">
          {description}
        </p>

        <div
          role="tablist"
          aria-label="Filter by Pillar"
          className="mt-8 flex flex-col items-stretch gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4"
        >
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button
              type="button"
              role="tab"
              aria-selected={activePillar === 'all'}
              onClick={() => selectPillar('all')}
              className={`archive-filter-tab font-mono-meta col-span-2 min-h-[38px] border px-3 py-2 text-center text-[10.5px] font-bold uppercase tracking-[0.1em] transition-colors sm:col-span-1 sm:min-h-[36px] sm:px-3.5 sm:text-[11px] sm:tracking-[0.12em] ${
                activePillar === 'all'
                  ? 'archive-filter-tab-active border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                  : 'border-[var(--color-border)] bg-[var(--bg-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
              }`}
            >
              All Pillars ({cards.length})
            </button>

            {siteConfig.pillars.map((pillar) => {
              const count = cards.filter((c) => c.pillar === pillar.slug).length;
              const isSelected = activePillar === pillar.slug;
              return (
                <button
                  key={pillar.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectPillar(pillar.slug)}
                  className={`archive-filter-tab font-mono-meta min-h-[38px] border px-2 py-2 text-center text-[10px] font-bold uppercase tracking-[0.06em] transition-colors sm:min-h-[36px] sm:px-3.5 sm:text-[11px] sm:tracking-[0.12em] ${
                    isSelected
                      ? 'archive-filter-tab-active border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--bg-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
                  }`}
                >
                  {pillar.indexNumber} {pillar.name} ({count})
                </button>
              );
            })}
          </div>

          <p className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted)]">
            Showing all {filteredCards.length} of {cards.length} indexed dispatches
          </p>
        </div>
      </div>

      {filteredCards.length === 0 ? (
        <div className="editorial-card mt-10 bg-[var(--bg-surface)] p-10 text-center">
          <p className="font-mono-meta text-[12px] uppercase tracking-[0.14em] text-[var(--color-muted)]">
            No published dispatches in this pillar yet.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredCards.map((card) => (
            <article
              key={card.href}
              className="archive-editorial-card editorial-card flex h-full flex-col justify-between overflow-hidden bg-[var(--bg-surface)] transition-colors hover:border-[var(--color-ink)]"
            >
              <Link href={card.href} className="flex flex-1 flex-col">
                <div className="archive-card-media">
                  <EditorialArtwork
                    preset={card.artworkPreset}
                    imageUrl={card.imageUrl}
                    imageFit={card.imageFit}
                    imagePosition={card.imagePosition}
                    alt={card.title}
                    aspectClassName="archive-artwork-aspect aspect-[4/3]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="eyebrow mb-2 truncate !text-[10px]">{card.eyebrow}</p>
                  <div className="md:min-h-[53px]">
                    <h2 className="font-heading text-pretty text-[21.5px] font-semibold !leading-[1.22] text-[var(--color-ink)] hover:text-[var(--color-amber)] md:line-clamp-2">
                      {card.title}
                    </h2>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-hero-sub)] md:line-clamp-3">
                    {card.sapo}
                  </p>
                </div>
              </Link>

              <div className="font-mono-meta flex items-center justify-between gap-2 border-t border-[var(--color-border)] px-6 py-3.5 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                <span className="truncate">{card.authorName}</span>
                <span className="sr-only">{' — '}</span>
                <span className="shrink-0">
                  {card.readTimeMinutes}m · {formatEditorialDate(card.updatedAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
