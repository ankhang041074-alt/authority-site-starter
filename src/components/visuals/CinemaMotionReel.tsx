'use client';

import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import { withBasePath } from '@/data/site.config';

export interface MotionReelSlide {
  url: string;
  caption: string;
}

export interface CinemaMotionReelProps {
  title: string;
  slides: MotionReelSlide[];
  ctaUrl?: string;
  ctaLabel?: string;
  ctaRefParam?: string;
  ctaAffiliateId?: string;
}

/**
 * <CinemaMotionReel /> — 0% External Leak Auto-Playing Product Motion Showcase:
 * - Replaces third-party YouTuber review embeds (which leak shoppers to rival affiliate descriptions).
 * - Cycles smoothly across local studio/flight/kit WebP frames with Ken-Burns zoom,
 *   segmented Story progress indicators, Play/Pause control, explicit width/height (CLS=0),
 *   and a direct merchant affiliate link in the footer.
 */
export function CinemaMotionReel({
  title,
  slides,
  ctaUrl,
  ctaLabel = 'Check Price →',
  ctaRefParam,
  ctaAffiliateId,
}: CinemaMotionReelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying || slides.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [isPlaying, slides.length]);

  if (slides.length === 0) return null;

  const currentSlide = slides[activeIndex] ?? slides[0];

  return (
    <figure
      data-testid="cinema-motion-reel"
      className="editorial-card my-6 overflow-hidden bg-[var(--bg-surface)]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--color-ink)]">
        {/* Segmented Story Progress Bars */}
        <div
          role="tablist"
          aria-label={`Motion showcase frames for ${title}`}
          className="absolute top-2.5 right-3 left-3 z-20 flex gap-1.5"
        >
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <button
                key={`${slide.url}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show frame ${idx + 1}: ${slide.caption}`}
                onClick={() => setActiveIndex(idx)}
                className="h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/25 transition-colors hover:bg-white/40"
              >
                <span
                  className={`block h-full rounded-full transition-all duration-500 ${
                    isActive
                      ? 'cinema-reel-active-bar w-full bg-[var(--color-cta)]'
                      : isPast
                        ? 'w-full bg-white/85'
                        : 'w-0 bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Showcase Badge + Play/Pause Toggle */}
        <div className="absolute top-5 right-3 left-3 z-20 flex items-center justify-between gap-2">
          <span className="font-mono-meta inline-flex items-center gap-1.5 rounded bg-black/70 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.09em] text-white backdrop-blur-sm">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${isPlaying ? 'bg-[var(--color-cta)]' : 'bg-slate-400'}`}
            />
            <span>
              {isPlaying ? (
                <>
                  LIVE MOTION<span className="hidden sm:inline"> SHOWCASE · AUTO-PLAY</span>
                </>
              ) : (
                <>
                  MOTION REEL<span className="hidden sm:inline"> · PAUSED</span>
                </>
              )}
            </span>
          </span>

          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? `Pause ${title} motion reel` : `Play ${title} motion reel`}
            className="font-mono-meta inline-flex items-center gap-1 rounded bg-black/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-black/90"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>
        </div>

        {/* Clean #FFFFFF Studio Stage with Crossfade + Ken-Burns Drift */}
        <div className="absolute inset-x-3 top-12 bottom-3 overflow-hidden rounded-[4px] bg-white shadow-inner sm:inset-x-5 sm:top-12 sm:bottom-3.5">
          {slides.map((slide, idx) => {
            const dims = IMAGE_DIMENSIONS[slide.url] ?? { width: 1000, height: 750 };
            const isActive = idx === activeIndex;
            return (
              <div
                key={`${slide.url}-${idx}`}
                aria-hidden={!isActive}
                className={`absolute inset-0 flex items-center justify-center p-2 transition-opacity duration-700 sm:p-3 ${
                  isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                <img
                  src={withBasePath(slide.url)}
                  alt={`${title} — ${slide.caption}`}
                  width={dims.width}
                  height={dims.height}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-contain ${
                    isActive
                      ? isPlaying
                        ? 'cinema-ken-burns'
                        : 'cinema-ken-burns cinema-ken-burns-paused'
                      : ''
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-[var(--color-border)] bg-[var(--bg-surface)] px-4 py-2.5 text-[12px] text-[var(--color-muted)]">
        <span className="min-w-0">
          <span className="font-mono-meta mr-2 font-bold text-[var(--color-ink)]">
            {String(activeIndex + 1).padStart(2, '0')}/{String(slides.length).padStart(2, '0')}
          </span>
          <span className="sr-only">{' — '}</span>
          <span>{currentSlide.caption}</span>
        </span>

        {ctaUrl ? (
          <a
            href={ctaUrl}
            target="_blank"
            rel={AFFILIATE_REL}
            referrerPolicy={AFFILIATE_REFERRER_POLICY}
            data-ref-param={ctaRefParam}
            data-ref-id={ctaAffiliateId}
            className="font-mono-meta inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[var(--color-cta)] hover:underline"
          >
            <span>{ctaLabel}</span>
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}
