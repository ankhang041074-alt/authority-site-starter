'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import { withBasePath } from '@/data/site.config';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';

export interface LiteYoutubeEmbedProps {
  videoId: string;
  title: string;
  sourceChannelName: string;
  sourceUrl?: string;
  posterUrl?: string;
  caption?: string;
  autoLoopMuted?: boolean;
  ctaUrl?: string;
  ctaLabel?: string;
  ctaRefParam?: string;
  ctaAffiliateId?: string;
}

/**
 * <LiteYoutubeEmbed /> — 0KB Pre-Load Official Video Facade + Zero-Leak Auto-Loop Mode:
 * - Zero ripped MP4 files (zero DMCA exposure, zero 4G bandwidth waste).
 * - Zero <iframe> rendered in SSR HTML (`activated` starts false for instant LCP & 0KB pre-load).
 * - When `autoLoopMuted` is enabled, uses IntersectionObserver (`rootMargin: '240px'`) on the client
 *   to auto-play muted seamless loops inline (`controls=0&rel=0&iv_load_policy=3&disablekb=1`)
 *   with a non-blocking Mute/Unmute toggle.
 * - Zero outbound `youtube.com/watch` links in `<figcaption>`: renders plain text source attribution
 *   and optional direct merchant affiliate CTA to prevent shopper leakage.
 */
export function LiteYoutubeEmbed({
  videoId,
  title,
  sourceChannelName,
  posterUrl,
  caption,
  autoLoopMuted = false,
  ctaUrl,
  ctaLabel,
  ctaRefParam,
  ctaAffiliateId,
}: LiteYoutubeEmbedProps) {
  const [activated, setActivated] = useState(false);
  const [muted, setMuted] = useState(true);
  const containerRef = useRef<HTMLElement>(null);

  const cleanId = videoId.replace(/[^A-Za-z0-9_-]/g, '');
  const resolvedPoster = posterUrl ? withBasePath(posterUrl) : null;
  const posterDims = posterUrl
    ? (IMAGE_DIMENSIONS[posterUrl] ?? { width: 1200, height: 675 })
    : { width: 1200, height: 675 };

  useEffect(() => {
    if (!autoLoopMuted || activated) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActivated(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px', threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [autoLoopMuted, activated]);

  const embedSrc = autoLoopMuted
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanId)}?autoplay=1&mute=${muted ? 1 : 0}&loop=1&playlist=${encodeURIComponent(cleanId)}&playsinline=1&controls=0&rel=0&iv_load_policy=3&disablekb=1`
    : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanId)}?autoplay=1&rel=0&playsinline=1`;

  return (
    <figure
      ref={containerRef}
      data-testid="lite-youtube-embed"
      data-autoloop-muted={autoLoopMuted ? 'true' : 'false'}
      className="editorial-card my-6 overflow-hidden bg-[var(--bg-surface)]"
    >
      <div className="relative aspect-[16/9] w-full bg-[#14171A]">
        {activated ? (
          <>
            <iframe
              key={autoLoopMuted ? `yt-${cleanId}-${muted ? 'm' : 'u'}` : `yt-${cleanId}`}
              src={embedSrc}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
            {autoLoopMuted ? (
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Unmute official product demo' : 'Mute official product demo'}
                className="font-mono-meta absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded bg-black/75 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-black/90"
              >
                {muted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Muted · Unmute</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sound On</span>
                  </>
                )}
              </button>
            ) : null}
          </>
        ) : (
          <button
            type="button"
            onClick={() => setActivated(true)}
            aria-label={`Play official video: ${title}`}
            className="group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden text-left focus:outline-none"
          >
            {resolvedPoster ? (
              <img
                src={resolvedPoster}
                alt={title}
                width={posterDims.width}
                height={posterDims.height}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-80 transition-opacity duration-200 group-hover:opacity-95"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1E293B_0%,#14171A_75%)]"
              />
            )}

            <span className="relative z-10 inline-flex items-center gap-2.5 rounded-full bg-[var(--color-cta)] px-5 py-3 text-[13px] font-bold text-white shadow-lg transition-transform duration-150 group-hover:scale-105">
              <Play className="h-4 w-4 fill-current" />
              <span>{autoLoopMuted ? 'Play Official Auto-Loop' : 'Play Official Demo'}</span>
            </span>

            <span className="font-mono-meta absolute top-3 left-3 z-10 rounded bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
              {autoLoopMuted
                ? 'FACTORY VIDEO · AUTO-LOOP MUTED'
                : 'OFFICIAL EMBED · 0KB PRE-LOAD'}
            </span>
          </button>
        )}
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-[var(--color-border)] px-4 py-2.5 text-[12px] text-[var(--color-muted)]">
        <span className="min-w-0">
          {caption ?? title}
          <span className="font-mono-meta ml-2 inline-block text-[10.5px] font-semibold text-[var(--color-ink)]">
            {`Source: ${sourceChannelName}`}
          </span>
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
            <span>{ctaLabel ?? 'Check Price →'}</span>
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}
