import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
  computeUnitEconomicsLeaderboard,
} from '@/data/affiliate-links.helper';
import type { GuideArticle } from '@/types/editorial';
import { formatProductDisplayName } from '@/lib/product-name';
import { formatMonthYear } from './ArticleSharedBlocks';

interface UnitEconomicsLeaderboardProps {
  guide: GuideArticle;
}

export function UnitEconomicsLeaderboard({
  guide,
}: UnitEconomicsLeaderboardProps) {
  const rows = computeUnitEconomicsLeaderboard(guide);
  if (rows.length === 0) {
    return null;
  }

  const isLineupMatrix = guide.leaderboardMode === 'lineup-matrix';
  const unitColumnHeader = guide.leaderboardUnitColumnLabel ?? 'One-Time / Dose';
  const checkedMonthYear = formatMonthYear(guide.updatedAt);

  return (
    <section
      id="unit-economics"
      data-testid="unit-economics-leaderboard"
      aria-labelledby="unit-economics-heading"
      className="my-14"
    >
      <div className="editorial-section-rule mb-5 border-t border-[var(--color-border)] pt-4">
        <p className="eyebrow">
          {isLineupMatrix
            ? 'FORMAT, LABEL SERVINGS & AUTO-REFILL MATRIX'
            : 'UNIT ECONOMICS LEADERBOARD · ONE-TIME & BUNDLE MATH'}
        </p>
        <h2
          id="unit-economics-heading"
          className="font-heading mt-1 text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]"
        >
          {isLineupMatrix
            ? 'Serving Math & One-Time vs. Auto-Refill Pricing by Format'
            : 'What Every Contender Actually Costs per Verified Dose'}
        </h2>
        <p className="mt-2 text-[15.5px] leading-relaxed text-[var(--color-hero-sub)]">
          {isLineupMatrix
            ? `Different delivery formats serve distinct daily vs. travel roles. Here is the nutrition-label serving count alongside live direct-store and Auto-Refill pricing (Prices checked ${checkedMonthYear}).`
            : `Normalized to live non-contract direct-store checkout pricing first, with verified subscription or multi-pack discounts noted separately (Prices checked ${checkedMonthYear}).`}
        </p>
      </div>

      <p className="table-swipe-hint font-mono-meta mb-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)] md:hidden">
        ← Swipe to compare all specs →
      </p>

      <div className="editorial-table-wrap editorial-card bg-[var(--bg-surface)]">
        <table className="editorial-sticky-table w-full min-w-[580px] text-left text-[13px] md:min-w-0 lg:text-[13.5px]">
          <thead>
            <tr className="editorial-thead-row font-mono-meta bg-[var(--bg-canvas)] text-[10.5px] uppercase tracking-[0.09em] text-[var(--color-muted)]">
              <th className="sticky-col-head min-w-[165px] border-r border-[var(--color-border)] bg-[var(--bg-canvas)] px-3 py-3 md:min-w-0 md:w-[29%] lg:px-3.5">
                {isLineupMatrix ? 'SKU & Protocol Role' : 'Product & Rank'}
              </th>
              <th className="px-2.5 py-3 lg:px-3">
                {isLineupMatrix ? 'One-Time (Servings)' : 'One-Time (Count)'}
              </th>
              <th className="border-l border-[var(--color-border)] px-2.5 py-3 lg:px-3">
                {unitColumnHeader}
              </th>
              <th className="min-w-[145px] border-l border-[var(--color-border)] px-2.5 py-3 md:min-w-0 lg:px-3">
                {isLineupMatrix ? 'Auto-Refill / Bundle Tiers' : '30-Day / Sub Tier'}
              </th>
              <th className="whitespace-nowrap border-l border-[var(--color-border)] px-2 py-3 text-right md:w-[1%] lg:px-3">
                Retailer
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isHighlighted = isLineupMatrix
                ? row.rank === 1
                : row.isLowestUnitCost;
              const rowBg = isHighlighted
                ? 'bg-[var(--bg-canvas)]'
                : 'bg-[var(--bg-surface)]';
              const rawTierText = isLineupMatrix
                ? (row.subscriptionNote ?? '—')
                : row.subscriptionNote
                  ? row.subscriptionNote
                  : row.monthlyCost !== null
                    ? `$${row.monthlyCost.toFixed(2)}/mo`
                    : '—';
              const tierLines = rawTierText
                .split(/\s*·\s*/)
                .map((s) => s.trim())
                .filter(Boolean);

              return (
                <tr key={row.productId} className={rowBg}>
                  <td
                    className={`sticky-col-cell min-w-[165px] border-r border-[var(--color-border)] md:min-w-0 ${rowBg} px-3 py-3.5 align-middle lg:px-3.5`}
                  >
                    <div className="font-semibold leading-snug text-[var(--color-ink)]">
                      <a
                        href={`#product-${row.productId}`}
                        className="hover:text-[var(--color-amber)]"
                      >
                        {isLineupMatrix
                          ? `#${row.rank} ${row.name}`
                          : formatProductDisplayName(row.brand, row.name, ' — ')}
                      </a>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono-meta text-[10.5px] uppercase tracking-[0.06em] text-[var(--color-muted)]">
                        {row.formatRoleLabel ?? `Ranked #${row.rank}`}
                      </span>
                      {row.isLowestUnitCost ? (
                        <span className="eyebrow inline-block !text-[10px] !text-[var(--color-amber)]">
                          ★ LOWEST UNIT COST
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="font-mono-meta whitespace-nowrap px-2.5 py-3.5 align-middle text-[12px] text-[var(--color-muted)] lg:px-3">
                    ${row.containerPrice.toFixed(2)} ({row.servingsPerContainer})
                  </td>
                  <td className="font-mono-meta min-w-[112px] border-l border-[var(--color-border)] px-2.5 py-3.5 align-middle text-[12px] font-bold leading-snug text-[var(--color-amber)] md:min-w-0 lg:px-3 lg:text-[12.5px]">
                    ${row.costPerServing.toFixed(2)} / {row.servingUnitLabel}
                  </td>
                  <td className="font-mono-meta min-w-[145px] border-l border-[var(--color-border)] px-2.5 py-3.5 align-middle text-[11.5px] leading-snug text-[var(--color-ink)] md:min-w-0 lg:px-3">
                    {tierLines.map((line, lIdx) => (
                      <span
                        key={lIdx}
                        className={
                          lIdx === 0
                            ? 'block'
                            : 'mt-0.5 block text-[var(--color-muted)]'
                        }
                      >
                        {line}
                      </span>
                    ))}
                  </td>
                  <td className="whitespace-nowrap border-l border-[var(--color-border)] px-2 py-3.5 text-right align-middle md:w-[1%] lg:px-3">
                    <a
                      href={row.primaryCta.url}
                      target="_blank"
                      rel={AFFILIATE_REL}
                      referrerPolicy={AFFILIATE_REFERRER_POLICY}
                      data-ref-param={row.primaryCta.refParam}
                      data-ref-id={row.primaryCta.affiliateId}
                      aria-label={row.primaryCta.label}
                      className="btn-table-buy block w-full text-center whitespace-nowrap"
                    >
                      Check Price ↗
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
