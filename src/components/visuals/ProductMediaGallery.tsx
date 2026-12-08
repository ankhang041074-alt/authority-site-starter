'use client';

import { useState } from 'react';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import { withBasePath } from '@/data/site.config';
import type {
  EditorialArtworkPreset,
  ProductGallerySlide,
} from '@/types/editorial';
import { EditorialArtwork } from './EditorialArtwork';

interface ProductMediaGalleryProps {
  primaryImageUrl?: string;
  galleryImages?: ProductGallerySlide[];
  preset?: EditorialArtworkPreset;
  alt: string;
  specimenCode?: string;
  photoCredit?: string;
}

/**
 * Interactive 3-Angle Product Gallery:
 * - Preserves exact 4:3 `EditorialArtwork` aspect & `object-contain` studio presentation.
 * - Lets hobby/gear shoppers switch between Studio Profile, In-Flight Detail, and RTF Kit
 *   without leaving the card, while every `<img>` carries explicit width/height (CLS = 0).
 */
export function ProductMediaGallery({
  primaryImageUrl,
  galleryImages = [],
  preset = 'expedition-backpack',
  alt,
  specimenCode,
  photoCredit,
}: ProductMediaGalleryProps) {
  const slides: ProductGallerySlide[] = [
    ...(primaryImageUrl ? [{ url: primaryImageUrl, label: 'Studio' }] : []),
    ...galleryImages,
  ];
  const [activeIndex, setActiveIndex] = useState(0);
  const current = slides[activeIndex] ?? slides[0];

  return (
    <div data-testid="product-media-gallery">
      <EditorialArtwork
        preset={preset}
        imageUrl={current?.url}
        variant="specimen"
        alt={current ? `${alt} — ${current.label}` : alt}
        specimenCode={specimenCode}
      />

      {slides.length > 1 ? (
        <div
          role="tablist"
          aria-label={`Product angle gallery for ${alt}`}
          className="mt-2 grid grid-cols-3 gap-1.5"
        >
          {slides.slice(0, 3).map((slide, idx) => {
            const dims = IMAGE_DIMENSIONS[slide.url] ?? { width: 1000, height: 750 };
            const isSelected = idx === activeIndex;
            return (
              <button
                key={`${slide.url}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`group flex flex-col items-center overflow-hidden rounded-[2px] border bg-white p-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-cta)] ${
                  isSelected
                    ? 'border-[var(--color-cta)] ring-1 ring-[var(--color-cta)]'
                    : 'border-[var(--color-border)] opacity-80 hover:opacity-100'
                }`}
              >
                <span className="relative block h-10 w-full overflow-hidden bg-white">
                  <img
                    src={withBasePath(slide.url)}
                    alt={`${alt} — ${slide.label}`}
                    width={dims.width}
                    height={dims.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span
                  className={`font-mono-meta mt-0.5 block w-full truncate text-center text-[9px] font-semibold uppercase tracking-[0.06em] ${
                    isSelected ? 'text-[var(--color-cta)]' : 'text-[var(--color-muted)]'
                  }`}
                >
                  {slide.label}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {primaryImageUrl ? (
        <p
          data-testid="photo-credit"
          className="font-mono-meta mt-1.5 text-[10px] tracking-[0.03em] text-[var(--color-muted)]"
        >
          {`Photo: Courtesy of ${photoCredit ?? 'Official Brand'}`}
        </p>
      ) : null}
    </div>
  );
}
