'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import type { CategorySkin, EditorialArtworkPreset } from '@/types/editorial';
import {
  formatProductDisplayName,
  stripLeadingBrand,
} from '@/lib/product-name';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';

export type HomeWinnerDepartment =
  | 'hardware-tech'
  | 'nutrition-sleep'
  | 'dermal-recovery';

export interface HomeWinnerCardItem {
  id: string;
  guideSlug: string;
  guideTitle: string;
  guideHref: string;
  auditHref: string;
  reviewHref?: string;
  pillarName: string;
  department: HomeWinnerDepartment;
  skin: CategorySkin;
  isShowcasePartner?: boolean;
  awardTag: string;
  scoreLabel: string;
  brand: string;
  productName: string;
  priceLabel: string;
  unitOrSpecMetric?: string;
  verifiedCouponCode?: string;
  imageUrl?: string;
  artworkPreset: EditorialArtworkPreset;
  primaryCta?: {
    url: string;
    refParam?: string;
    affiliateId?: string;
  };
}

interface HomeWinnerShowroomProps {
  items: HomeWinnerCardItem[];
  totalGuidesCount: number;
}

type DepartmentFilter = 'all' | 'partners' | HomeWinnerDepartment;

const INITIAL_VISIBLE = 12;

const DEPARTMENT_TABS: ReadonlyArray<{
  id: DepartmentFilter;
  label: string;
}> = [
  { id: 'all', label: 'All Departments' },
  { id: 'partners', label: 'Partner Brands' },
  { id: 'hardware-tech', label: 'Smart Home, Auto & RC' },
  { id: 'nutrition-sleep', label: 'Nutrition, Pet & Sleep' },
  { id: 'dermal-recovery', label: 'Dermal & Recovery' },
];

function getRibbonTheme(skin: CategorySkin) {
  if (skin === 'auto-tech') {
    return {
      bar: 'bg-[#0B1120] text-white',
      tag: 'text-[#7DD3FC]',
      score: 'bg-[#0369A1] text-white',
    };
  }
  if (skin === 'hobby-tech') {
    return {
      bar: 'bg-[#0F172A] text-white',
      tag: 'text-[#FDBA74]',
      score: 'bg-[#C2410C] text-white',
    };
  }
  if (skin === 'outdoor-field') {
    return {
      bar: 'bg-[#1B4332] text-white',
      tag: 'text-[#FDE68A]',
      score: 'bg-[#C2410C] text-white',
    };
  }
  if (skin === 'smart-home') {
    return {
      bar: 'bg-[#1C1917] text-white',
      tag: 'text-[#FDE68A]',
      score: 'bg-[#B45309] text-white',
    };
  }
  return {
    bar: 'bg-[var(--bg-canvas)] text-[var(--color-ink)]',
    tag: 'text-[var(--color-amber)]',
    score: 'bg-[var(--color-ink)] text-white',
  };
}

export function HomeWinnerShowroom({
  items,
  totalGuidesCount,
}: HomeWinnerShowroomProps) {
  const [activeDepartment, setActiveDepartment] = useState<DepartmentFilter>('all');
  const [expanded, setExpanded] = useState(false);

  const counts = useMemo(() => {
    const map: Record<DepartmentFilter, number> = {
      all: items.length,
      partners: 0,
      'hardware-tech': 0,
      'nutrition-sleep': 0,
      'dermal-recovery': 0,
    };
    for (const item of items) {
      map[item.department] += 1;
      if (item.isShowcasePartner) map.partners += 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeDepartment === 'all') return items;
    if (activeDepartment === 'partners') {
      return items.filter((item) => item.isShowcasePartner);
    }
    return items.filter((item) => item.department === activeDepartment);
  }, [activeDepartment, items]);

  const visibleItems =
    expanded || filteredItems.length <= INITIAL_VISIBLE
      ? filteredItems
      : filteredItems.slice(0, INITIAL_VISIBLE);

  const hasOverflow = filteredItems.length > INITIAL_VISIBLE;

  function selectDepartment(next: DepartmentFilter) {
    setActiveDepartment(next);
    setExpanded(false);
  }

  return (
    <div>
      {/* Interactive Department Filter Bar (SSR defaults to 'all' so every #1 winner is crawlable at Depth-1) */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter #1 Ranked Picks by Department"
          className="flex flex-wrap gap-2"
        >
          {DEPARTMENT_TABS.map((tab) => {
            const count = counts[tab.id];
            if (tab.id !== 'all' && count === 0) return null;
            const isSelected = activeDepartment === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-winner-tab={tab.id}
                onClick={() => selectDepartment(tab.id)}
                className={`archive-filter-tab font-mono-meta min-h-[34px] border px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] transition-colors ${
                  isSelected
                    ? 'archive-filter-tab-active border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                    : 'border-[var(--color-border)] bg-[var(--bg-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <p className="font-mono-meta text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
          Showing {visibleItems.length} of {filteredItems.length} #1 picks · {totalGuidesCount} guides audited
        </p>
      </div>

      {/* Auto-Scaling Uniform Card Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleItems.map((item) => {
          const ribbonTheme = getRibbonTheme(item.skin);
          return (
            <article
              key={`${item.guideSlug}-${item.id}`}
              data-department={item.department}
              className="home-winner-card editorial-card flex h-full min-w-0 flex-col justify-between overflow-hidden bg-[var(--bg-surface)]"
            >
              <div className="min-w-0">
                <div
                  className={`flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-3.5 py-2.5 ${ribbonTheme.bar}`}
                >
                  <span
                    className={`font-mono-meta truncate text-[10px] font-bold uppercase tracking-[0.08em] ${ribbonTheme.tag}`}
                  >
                    {item.awardTag}
                  </span>
                  <span className="sr-only">{' — '}</span>
                  <span
                    className={`font-mono-meta shrink-0 rounded-[2px] px-1.5 py-0.5 text-[10.5px] font-bold ${ribbonTheme.score}`}
                  >
                    {item.scoreLabel}
                  </span>
                </div>

                <Link href={item.reviewHref ?? item.auditHref} className="block p-4 pb-3">
                  <EditorialArtwork
                    preset={item.artworkPreset}
                    imageUrl={item.imageUrl}
                    variant="specimen"
                    compact={true}
                    alt={formatProductDisplayName(item.brand, item.productName)}
                  />
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p className="font-mono-meta truncate text-[10px] uppercase tracking-[0.09em] text-[var(--color-muted)]">
                      {item.brand}
                    </p>
                    {item.verifiedCouponCode ? (
                      <span className="coupon-badge font-mono-meta shrink-0 bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[var(--color-amber)]">
                        {`CODE: ${item.verifiedCouponCode}`}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-heading mt-1 line-clamp-2 min-h-[2.44em] text-[18.5px] font-semibold leading-[1.22] text-[var(--color-ink)] hover:text-[var(--color-amber)]">
                    {stripLeadingBrand(item.brand, item.productName)}
                  </h3>
                  <p className="font-mono-meta mt-2 text-[12px] font-bold text-[var(--color-ink)]">
                    {item.priceLabel}
                  </p>
                  {item.unitOrSpecMetric ? (
                    <p className="font-mono-meta mt-0.5 truncate text-[10.5px] font-medium text-[var(--color-amber)]">
                      {item.unitOrSpecMetric}
                    </p>
                  ) : null}
                </Link>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] bg-[var(--bg-canvas)]/55 px-4 py-3">
                {item.primaryCta ? (
                  <>
                    <Link
                      href={item.reviewHref ?? item.auditHref}
                      className="font-mono-meta whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
                    >
                      {item.reviewHref ? 'Full Review →' : 'Read Audit →'}
                    </Link>
                    <a
                      href={item.primaryCta.url}
                      target="_blank"
                      rel={AFFILIATE_REL}
                      referrerPolicy={AFFILIATE_REFERRER_POLICY}
                      data-ref-param={item.primaryCta.refParam}
                      data-ref-id={item.primaryCta.affiliateId}
                      className="btn-editorial-amber btn-buy-cta whitespace-nowrap !px-3 !py-1.5 !text-[11px]"
                    >
                      Check Price
                    </a>
                  </>
                ) : (
                  <Link
                    href={item.auditHref}
                    className="font-mono-meta flex w-full items-center justify-between py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink)] hover:text-[var(--color-amber)]"
                  >
                    <span>Read Full Spec Audit</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {hasOverflow ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="btn-editorial-secondary font-mono-meta !text-[11px] uppercase tracking-[0.1em]"
          >
            {expanded
              ? `Show Top ${INITIAL_VISIBLE} Category Winners ↑`
              : `Expand All ${filteredItems.length} #1 Category Winners ↓`}
          </button>
        </div>
      ) : null}
    </div>
  );
}
