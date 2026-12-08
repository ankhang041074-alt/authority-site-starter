'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BatteryCharging, Calculator, ExternalLink, ShieldCheck, Sun } from 'lucide-react';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import { resolvePartnerEntry } from '@/lib/attribution';
import type {
  InteractiveToolArticle,
  InteractiveToolProductOption,
} from '@/types/editorial';
import { CouponCopyBadge } from '@/components/article/CouponCopyBadge';

interface InteractiveBuyerToolClientProps {
  tool: InteractiveToolArticle;
}

function getPartnerTrackingAttrs(url: string): {
  'data-ref-param'?: string;
  'data-ref-id'?: string;
} {
  try {
    const hostname = new URL(url).hostname;
    const partner = resolvePartnerEntry(hostname);
    if (partner.active && partner.affiliateId) {
      return {
        'data-ref-param': partner.refParam,
        'data-ref-id': partner.affiliateId,
      };
    }
  } catch {
    // Keep clean outbound attributes if URL parsing fails
  }
  return {};
}

function RecommendedPartnerCard({
  option,
  reasonNote,
}: {
  option: InteractiveToolProductOption;
  reasonNote: string;
}) {
  const trackingAttrs = getPartnerTrackingAttrs(option.ctaUrl);
  return (
    <div
      data-testid="tool-recommended-card"
      className="editorial-subbox mt-5 border border-[var(--color-ink)] bg-[var(--bg-canvas)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2.5">
        <span className="eyebrow !text-[10px]">
          {`MATCHED AUDITED PICK · ${option.badge.toUpperCase()}`}
        </span>
        <span className="sr-only">{' — '}</span>
        <span className="font-mono-meta text-[11px] font-bold text-[var(--color-ink)]">
          {option.priceDisplay}
          {option.netAfterCodeDisplay ? ` (${option.netAfterCodeDisplay})` : ''}
        </span>
      </div>

      <h3 className="font-heading mt-3 text-[20px] font-semibold leading-snug text-[var(--color-ink)]">
        {`${option.brand} ${option.name}`}
      </h3>
      <p className="font-mono-meta mt-1 text-[11px] uppercase tracking-[0.08em] text-[var(--color-amber)]">
        {option.keyMetric}
      </p>
      <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--color-hero-sub)]">
        {reasonNote}
      </p>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--color-muted)]">
        {option.summary}
      </p>

      {option.couponVerified && option.couponCode ? (
        <div className="mt-3.5">
          <CouponCopyBadge code={option.couponCode} note={option.couponNote} />
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a
          href={option.ctaUrl}
          target="_blank"
          rel={AFFILIATE_REL}
          referrerPolicy={AFFILIATE_REFERRER_POLICY}
          data-testid="tool-recommended-cta"
          {...trackingAttrs}
          className="btn-editorial-primary inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2.5 text-[12px]"
        >
          <span>{option.ctaLabel}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>

        {option.reviewHref ? (
          <Link
            href={option.reviewHref}
            className="font-mono-meta inline-flex min-h-[44px] items-center border border-[var(--color-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
          >
            Read Full SKU Review →
          </Link>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Starter Reference Interactive Calculator (`unit-cost-roi-calculator`):
 * Replace or extend this switch with niche-specific deterministic calculators
 * (e.g., runtime sizing, compatibility checker, cost-per-serving & daily limit guard,
 * or 5-year TCO / break-even calculator). Always mirror exact formulas and worked
 * baselines in `getToolReferenceFormula()` (`src/data/tools/index.ts`) so non-JS AI
 * crawlers reading `/llms-full.txt` and `/api/markdown` see identical math.
 */
function UnitCostRoiCalculator({ tool }: { tool: InteractiveToolArticle }) {
  const [batteryWh, setBatteryWh] = useState<number>(1024);
  const [loadWatts, setLoadWatts] = useState<number>(60);
  const [dutyPct, setDutyPct] = useState<number>(40);
  const [sunHours, setSunHours] = useState<number>(5);

  const computed = useMemo(() => {
    const usableWh = Math.round(batteryWh * 0.85);
    const dailyWh = Math.round(loadWatts * 24 * (dutyPct / 100));
    const avgWatts = Number((dailyWh / 24).toFixed(1));
    const rawRuntimeHours = (usableWh / Math.max(1, dailyWh)) * 24;
    const runtimeHours = Math.max(1, Math.round(rawRuntimeHours * 10) / 10);
    const runtimeDays = Number((rawRuntimeHours / 24).toFixed(1));
    const rawSolarW = dailyWh / (sunHours * 0.75);
    const recommendedSolarW = Math.max(100, Math.ceil(rawSolarW / 100) * 100);

    let matchedId = tool.productOptions[0]?.id ?? '';
    let reasonNote =
      'Balanced 1,024Wh LiFePO4 tier delivering 870Wh usable capacity with a 200W solar margin for multi-day off-grid loads.';
    if (batteryWh <= 512 && tool.productOptions[2]) {
      matchedId = tool.productOptions[2].id;
      reasonNote =
        'Compact 512Wh tier matches lighter weekend loads while minimizing carry weight.';
    } else if (batteryWh <= 768 && tool.productOptions[1]) {
      matchedId = tool.productOptions[1].id;
      reasonNote =
        'Mid-size 768Wh tier balances overnight headroom and portability for moderate continuous loads.';
    }

    const matchedOption =
      tool.productOptions.find((opt) => opt.id === matchedId) ?? tool.productOptions[0];

    return {
      usableWh,
      dailyWh,
      avgWatts,
      runtimeHours,
      runtimeDays,
      rawSolarW: Math.round(rawSolarW),
      recommendedSolarW,
      matchedOption,
      reasonNote,
    };
  }, [batteryWh, dutyPct, loadWatts, sunHours, tool.productOptions]);

  return (
    <section
      id="interactive-calculator"
      data-testid="interactive-tool-widget"
      aria-labelledby="tool-widget-heading"
      className="editorial-card overflow-hidden bg-[var(--bg-surface)]"
    >
      <div className="border-b border-[var(--color-border)] bg-[var(--bg-canvas)] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow inline-flex items-center gap-1.5 !text-[10px]">
            <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>FREE NO-SIGNUP RUNTIME &amp; SOLAR SIZING CALCULATOR</span>
          </p>
          <span className="sr-only">{' — '}</span>
          <span className="font-mono-meta text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
            Live Instant Math · 85% Usable LiFePO4 Model
          </span>
        </div>
        <h2
          id="tool-widget-heading"
          className="font-heading mt-1.5 text-[22px] font-semibold leading-snug text-[var(--color-ink)] sm:text-[26px]"
        >
          Model Daily Energy Draw, Off-Grid Runtime &amp; Solar Recharge Size
        </h2>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="tool-battery-wh"
              className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]"
            >
              1. Battery Station Size (Wh)
            </label>
            <select
              id="tool-battery-wh"
              value={batteryWh}
              onChange={(e) => setBatteryWh(Number(e.target.value))}
              className="min-h-[44px] w-full border border-[var(--color-border)] bg-[var(--bg-canvas)] px-3 py-2 text-[14.5px] text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
            >
              <option value={512}>512 Wh (Compact Weekend Station)</option>
              <option value={768}>768 Wh (Mid-Size Portable Station)</option>
              <option value={1024}>1,024 Wh (Standard 1kWh LiFePO4 Bank)</option>
              <option value={2048}>2,048 Wh (Extended Expedition Bank)</option>
            </select>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="tool-load-watts"
              className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]"
            >
              2. Active Appliance Load (Watts)
            </label>
            <select
              id="tool-load-watts"
              value={loadWatts}
              onChange={(e) => setLoadWatts(Number(e.target.value))}
              className="min-h-[44px] w-full border border-[var(--color-border)] bg-[var(--bg-canvas)] px-3 py-2 text-[14.5px] text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
            >
              <option value={45}>45W (Compact 12V Cooler / Router)</option>
              <option value={60}>60W (Mid-Size 12V Dual-Zone / CPAP)</option>
              <option value={90}>90W (Laptop + Dual Monitor Workstation)</option>
            </select>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="tool-duty-pct"
              className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]"
            >
              3. Average Duty Cycle (%)
            </label>
            <select
              id="tool-duty-pct"
              value={dutyPct}
              onChange={(e) => setDutyPct(Number(e.target.value))}
              className="min-h-[44px] w-full border border-[var(--color-border)] bg-[var(--bg-canvas)] px-3 py-2 text-[14.5px] text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
            >
              <option value={25}>25% (Mild Climate / Light Cycling)</option>
              <option value={40}>40% (Warm Summer / Balanced Daily Load)</option>
              <option value={60}>60% (Heavy Summer / High Utilization)</option>
            </select>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="tool-sun-hours"
              className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-ink)]"
            >
              4. Daily Peak Sun Hours
            </label>
            <select
              id="tool-sun-hours"
              value={sunHours}
              onChange={(e) => setSunHours(Number(e.target.value))}
              className="min-h-[44px] w-full border border-[var(--color-border)] bg-[var(--bg-canvas)] px-3 py-2 text-[14.5px] text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
            >
              <option value={3}>3h (Cloudy / Northern Winter)</option>
              <option value={5}>5h (Mixed Fair Weather)</option>
              <option value={6.5}>6.5h (Clear Desert Sun)</option>
            </select>
          </div>
        </div>

        <div
          data-testid="tool-primary-result"
          className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-5 sm:grid-cols-3"
        >
          <div className="editorial-subbox border border-[var(--color-border)] bg-[var(--bg-canvas)] p-4">
            <p className="font-mono-meta inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
              <BatteryCharging className="h-3.5 w-3.5 text-[var(--color-amber)]" aria-hidden="true" />
              <span>Est. Daily Energy Draw</span>
            </p>
            <p className="font-heading mt-1.5 text-[28px] font-bold leading-none text-[var(--color-ink)]">
              {`${computed.dailyWh} Wh/day`}
            </p>
            <p className="mt-1.5 text-[12.5px] text-[var(--color-muted)]">
              {`~${computed.avgWatts}W average continuous draw`}
            </p>
          </div>

          <div className="editorial-subbox border border-[var(--color-border)] bg-[var(--bg-canvas)] p-4">
            <p className="font-mono-meta inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-pro)]" aria-hidden="true" />
              <span>Off-Grid Runtime (No Solar)</span>
            </p>
            <p className="font-heading mt-1.5 text-[28px] font-bold leading-none text-[var(--color-ink)]">
              {`${computed.runtimeHours} hrs`}
            </p>
            <p className="mt-1.5 text-[12.5px] text-[var(--color-muted)]">
              {`~${computed.runtimeDays} days from ${computed.usableWh}Wh usable`}
            </p>
          </div>

          <div className="editorial-subbox border border-[var(--color-border)] bg-[var(--bg-canvas)] p-4">
            <p className="font-mono-meta inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
              <Sun className="h-3.5 w-3.5 text-[var(--color-amber)]" aria-hidden="true" />
              <span>Minimum Solar Array</span>
            </p>
            <p className="font-heading mt-1.5 text-[28px] font-bold leading-none text-[var(--color-ink)]">
              {`${computed.recommendedSolarW}W Panel`}
            </p>
            <p className="mt-1.5 text-[12.5px] text-[var(--color-muted)]">
              {`Exact break-even: ${computed.rawSolarW}W at 0.75 MPPT`}
            </p>
          </div>
        </div>

        <RecommendedPartnerCard
          option={computed.matchedOption}
          reasonNote={computed.reasonNote}
        />
      </div>
    </section>
  );
}

export function InteractiveBuyerToolClient({ tool }: InteractiveBuyerToolClientProps) {
  switch (tool.toolKind) {
    case 'unit-cost-roi-calculator':
      return <UnitCostRoiCalculator tool={tool} />;
  }
}
