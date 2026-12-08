import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
} from '@/data/affiliate-links.helper';
import type { HardwareComparisonMatrix } from '@/types/editorial';
import { formatMonthYear } from './ArticleSharedBlocks';

interface HardwareSpecMatrixProps {
  matrix?: HardwareComparisonMatrix;
  updatedAt?: string;
}

export function HardwareSpecMatrix({ matrix, updatedAt }: HardwareSpecMatrixProps) {
  if (!matrix || matrix.rows.length === 0) {
    return null;
  }
  const checkedLabel = updatedAt ? ` (Prices checked ${formatMonthYear(updatedAt)}.)` : '';

  return (
    <section
      id="hardware-matrix"
      data-testid="hardware-spec-matrix"
      aria-labelledby="hardware-matrix-heading"
      className="my-12"
    >
      <div className="editorial-section-rule mb-5 border-t border-[var(--color-border)] pt-4">
        <p className="eyebrow">{matrix.eyebrow}</p>
        <h2
          id="hardware-matrix-heading"
          className="font-heading mt-1 text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]"
        >
          {matrix.heading}
        </h2>
        <p className="mt-2 text-[15.5px] leading-relaxed text-[var(--color-hero-sub)]">
          {matrix.subtitle}
          {checkedLabel}
        </p>
      </div>

      <p className="table-swipe-hint font-mono-meta mb-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)] md:hidden">
        ← Swipe to compare all specs →
      </p>

      <div className="editorial-table-wrap editorial-card bg-[var(--bg-surface)]">
        <table className="editorial-sticky-table w-full min-w-[700px] text-left text-[12.5px] md:min-w-0 lg:text-[13px]">
          <thead>
            <tr className="editorial-thead-row font-mono-meta bg-[var(--bg-canvas)] text-[10px] uppercase tracking-[0.08em] text-[var(--color-muted)] lg:text-[10.5px]">
              <th className="sticky-col-head min-w-[155px] border-r border-[var(--color-border)] bg-[var(--bg-canvas)] px-2.5 py-3 md:min-w-0 md:w-[20%] lg:px-3">
                Model
              </th>
              {matrix.columns.map((col, cIdx) => (
                <th
                  key={col}
                  className={`min-w-[115px] px-2 py-3 md:min-w-0 lg:px-3 ${
                    cIdx > 0 ? 'border-l border-[var(--color-border)]' : ''
                  }`}
                >
                  {col}
                </th>
              ))}
              <th className="whitespace-nowrap border-l border-[var(--color-border)] px-2 py-3 text-right md:w-[1%] lg:px-3">
                Official
              </th>
            </tr>
          </thead>
          <tbody>
            {matrix.rows.map((row, idx) => {
              const rowBg = idx === 0 ? 'bg-[var(--bg-canvas)]' : 'bg-[var(--bg-surface)]';
              return (
                <tr key={row.productId} className={rowBg}>
                  <td
                    className={`sticky-col-cell min-w-[155px] border-r border-[var(--color-border)] md:min-w-0 ${rowBg} px-2.5 py-3 align-middle lg:px-3 lg:py-3.5`}
                  >
                    <a
                      href={`#product-${row.productId}`}
                      className="font-semibold leading-snug text-[var(--color-ink)] hover:text-[var(--color-amber)]"
                    >
                      {row.modelName}
                    </a>
                    {row.highlightBadge ? (
                      <div className="mt-1">
                        <span className="eyebrow inline-block !text-[9.5px] !text-[var(--color-amber)] lg:!text-[10px]">
                          {row.highlightBadge}
                        </span>
                      </div>
                    ) : null}
                  </td>
                  {row.values.map((val, vIdx) => (
                    <td
                      key={`${row.productId}-col-${vIdx}`}
                      className={`font-mono-meta min-w-[115px] px-2 py-3 align-middle text-[11.5px] leading-snug md:min-w-0 lg:px-3 lg:py-3.5 lg:text-[12px] ${
                        vIdx > 0 ? 'border-l border-[var(--color-border)] ' : ''
                      }${
                        vIdx === 0
                          ? 'font-bold text-[var(--color-amber)]'
                          : 'text-[var(--color-ink)]'
                      }`}
                    >
                      {val}
                    </td>
                  ))}
                  <td className="whitespace-nowrap border-l border-[var(--color-border)] px-2 py-3 text-right align-middle md:w-[1%] lg:px-3 lg:py-3.5">
                    <a
                      href={row.ctaUrl}
                      target="_blank"
                      rel={AFFILIATE_REL}
                      referrerPolicy={AFFILIATE_REFERRER_POLICY}
                      data-ref-param={row.refParam}
                      data-ref-id={row.affiliateId}
                      className="btn-table-buy block w-full text-center whitespace-nowrap"
                    >
                      {row.ctaLabel ?? 'Check Price ↗'}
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
