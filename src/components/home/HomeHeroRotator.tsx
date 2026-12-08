'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { EditorialArtworkPreset, ImageObjectFit } from '@/types/editorial';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';

export interface HeroSpotlightSlide {
  slug: string;
  href: string;
  tabLabel: string;
  departmentBadge: string;
  eyebrow: string;
  title: string;
  sapo: string;
  authorName: string;
  readTimeMinutes: number;
  imageUrl?: string;
  imageFit?: ImageObjectFit;
  imagePosition?: string;
  artworkPreset: EditorialArtworkPreset;
  winnerLabel?: string;
  verifiedCouponCode?: string;
}

interface HomeHeroRotatorProps {
  slides: HeroSpotlightSlide[];
}

const AUTO_ROTATE_MS = 5000;

export function HomeHeroRotator({ slides }: HomeHeroRotatorProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Deterministic SSR slide 0 on initial load protects cold-load LCP (priority={idx === 0});
  // auto-advance every 5 seconds unless paused or user prefers reduced motion.
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;

  function selectSlide(nextIdx: number) {
    const normalized = ((nextIdx % slides.length) + slides.length) % slides.length;
    setActiveIndex(normalized);
  }

  return (
    <article
      data-testid="home-hero-right"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="home-hero-card product-review-card editorial-card flex h-full min-w-0 flex-col justify-between overflow-hidden bg-[var(--bg-surface)]"
    >
      {/* Stacked CSS Grid locks card height at exact max slide height -> 0px CLS & <=2px heroDelta across all 4 slides */}
      <div className="grid min-w-0 flex-1">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.slug}
              data-hero-slide={idx}
              aria-hidden={!isActive}
              className={`col-start-1 row-start-1 flex min-w-0 flex-col justify-between transition-opacity duration-300 ${
                isActive
                  ? 'relative z-10 opacity-100'
                  : 'pointer-events-none invisible z-0 opacity-0'
              }`}
            >
              <Link
                href={slide.href}
                tabIndex={isActive ? 0 : -1}
                className="flex min-w-0 flex-1 flex-col justify-between"
              >
                <div className="min-w-0">
                  <EditorialArtwork
                    preset={slide.artworkPreset}
                    imageUrl={slide.imageUrl}
                    imageFit={slide.imageFit}
                    imagePosition={slide.imagePosition}
                    priority={idx === 0}
                    alt={slide.title}
                    specimenCode={slide.departmentBadge}
                    aspectClassName="home-hero-cover-aspect aspect-[4/3]"
                  />
                  <div className="p-5 pb-3 sm:p-6 sm:pb-4">
                    <p className="eyebrow mb-1.5 truncate">{slide.eyebrow}</p>
                    <h2 className="font-heading text-pretty line-clamp-2 min-h-[2.44em] text-[22px] font-semibold leading-[1.22] text-[var(--color-ink)] hover:text-[var(--color-amber)]">
                      {slide.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 min-h-[2.9em] text-[14.5px] leading-relaxed text-[var(--color-hero-sub)]">
                      {slide.sapo}
                    </p>
                    {slide.winnerLabel ? (
                      <div className="mt-3 flex items-center gap-2 rounded-[4px] border border-[var(--color-border)] bg-[var(--bg-canvas)] px-3 py-1.5">
                        <span className="font-mono-meta shrink-0 text-[10px] font-bold uppercase tracking-[0.07em] text-[var(--color-amber)]">
                          #1 WINNER
                        </span>
                        <span className="sr-only">{' — '}</span>
                        <span className="font-mono-meta min-w-0 flex-1 truncate text-[11px] font-semibold text-[var(--color-ink)]">
                          {slide.winnerLabel}
                        </span>
                        {slide.verifiedCouponCode ? (
                          <>
                            <span className="sr-only">{' — '}</span>
                            <span className="coupon-badge font-mono-meta shrink-0 bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-[var(--color-amber)]">
                              {`CODE: ${slide.verifiedCouponCode}`}
                            </span>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="px-5 pb-3.5 sm:px-6">
                  <div className="font-mono-meta flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5 text-[10px] uppercase tracking-[0.05em] text-[var(--color-muted)]">
                    <span className="min-w-0 truncate">
                      {`${slide.authorName} · ${slide.readTimeMinutes}m`}
                    </span>
                    <span className="sr-only">{' — '}</span>
                    <span className="shrink-0 whitespace-nowrap font-semibold text-[var(--color-ink)]">
                      Read Full Audit →
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Interactive 4-Department Quick-Switch Bar (strictly outside <Link> — zero nested interactive elements) */}
      {slides.length > 1 ? (
        <div className="border-t border-[var(--color-border)] bg-[var(--bg-canvas)] px-4 py-3 sm:px-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono-meta inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--color-amber)]"
              />
              Featured Audits · Auto-Rotating
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono-meta text-[10px] font-bold text-[var(--color-ink)]">
                {`${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`}
              </span>
              <button
                type="button"
                onClick={() => selectSlide(activeIndex - 1)}
                aria-label="Previous featured audit"
                className="inline-flex h-6 w-6 items-center justify-center rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-surface)] text-[12px] font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => selectSlide(activeIndex + 1)}
                aria-label="Next featured audit"
                className="inline-flex h-6 w-6 items-center justify-center rounded-[3px] border border-[var(--color-border)] bg-[var(--bg-surface)] text-[12px] font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
              >
                ›
              </button>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Featured department audits"
            className={`grid grid-cols-2 gap-1.5 ${
              slides.length === 6
                ? 'sm:grid-cols-3'
                : slides.length >= 5
                  ? 'sm:grid-cols-5'
                  : 'sm:grid-cols-4'
            }`}
          >
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              const isOddLastMobile =
                slides.length % 2 === 1 && idx === slides.length - 1;
              return (
                <button
                  key={slide.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-hero-tab={idx}
                  onClick={() => selectSlide(idx)}
                  className={`font-mono-meta truncate rounded-[3px] border py-1.5 text-center font-bold uppercase transition-colors ${
                    slides.length === 6
                      ? 'px-2 text-[10px] tracking-[0.04em]'
                      : slides.length >= 5
                        ? 'px-1.5 text-[9.5px] tracking-[0.03em]'
                        : 'px-2 text-[10px] tracking-[0.05em]'
                  } ${isOddLastMobile ? 'col-span-2 sm:col-span-1' : ''} ${
                    isActive
                      ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--bg-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
                  }`}
                >
                  {slide.tabLabel}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </article>
  );
}
