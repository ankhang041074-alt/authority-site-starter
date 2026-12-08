import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { CompatibilityGateConfig, CompatibilityGateRule } from '@/types/editorial';

interface CompatibilityGateBoxProps {
  gate?: CompatibilityGateConfig;
}

const STATUS_META: Record<
  CompatibilityGateRule['status'],
  {
    badgeLabel: string;
    borderClass: string;
    badgeClass: string;
    iconClass: string;
  }
> = {
  supported: {
    badgeLabel: 'SUPPORTED',
    borderClass: 'border-l-[var(--color-pro)]',
    badgeClass: 'bg-emerald-50 text-[#0F6E56] border-emerald-200',
    iconClass: 'text-[#0F6E56]',
  },
  conditional: {
    badgeLabel: 'CONDITIONAL',
    borderClass: 'border-l-[#B45309]',
    badgeClass: 'bg-amber-50 text-[#92400E] border-amber-200',
    iconClass: 'text-[#B45309]',
  },
  unsupported: {
    badgeLabel: 'NOT SUPPORTED',
    borderClass: 'border-l-[var(--color-con)]',
    badgeClass: 'bg-red-50 text-[#B93829] border-red-200',
    iconClass: 'text-[#B93829]',
  },
};

function GateStatusIcon({ status }: { status: CompatibilityGateRule['status'] }) {
  const iconClass = `h-4 w-4 shrink-0 ${STATUS_META[status].iconClass}`;
  switch (status) {
    case 'supported':
      return <CheckCircle2 className={iconClass} aria-hidden="true" />;
    case 'conditional':
      return <AlertTriangle className={iconClass} aria-hidden="true" />;
    case 'unsupported':
      return <XCircle className={iconClass} aria-hidden="true" />;
  }
}

/**
 * <CompatibilityGateBox /> — Pre-Purchase Hardware Qualification Gate:
 * Surfaces mandatory vehicle, head-unit, OS, or platform compatibility rules
 * above the fold so shoppers never order incompatible SKUs (cutting return/refund friction).
 */
export function CompatibilityGateBox({ gate }: CompatibilityGateBoxProps) {
  if (!gate || gate.rules.length === 0) {
    return null;
  }

  return (
    <section
      id="compatibility-gate"
      data-testid="compatibility-gate-box"
      aria-labelledby="compatibility-gate-heading"
      className="editorial-card my-7 overflow-hidden bg-[var(--bg-surface)]"
    >
      <div className="border-b border-[var(--color-border)] bg-[var(--bg-canvas)] px-5 py-3.5 sm:px-6">
        <p className="eyebrow !text-[10px]">
          {gate.eyebrow ?? 'COMPATIBILITY GATE · VERIFY BEFORE BUYING'}
        </p>
        <h2
          id="compatibility-gate-heading"
          className="font-heading mt-1 text-[20px] font-medium leading-snug text-[var(--color-ink)] sm:text-[22px]"
        >
          {gate.heading}
        </h2>
      </div>

      <div
        className={`grid gap-4 p-5 sm:p-6 ${
          gate.rules.length === 2 || gate.rules.length === 4
            ? 'sm:grid-cols-2'
            : gate.rules.length >= 3
              ? 'md:grid-cols-3'
              : 'grid-cols-1'
        }`}
      >
        {gate.rules.map((rule, idx) => {
          const meta = STATUS_META[rule.status];
          return (
            <div
              key={`${rule.status}-${rule.title}-${idx}`}
              data-compatibility-status={rule.status}
              className={`flex min-w-0 flex-col rounded-[4px] border border-[var(--color-border)] border-l-[3px] ${meta.borderClass} bg-[var(--bg-canvas)] p-4`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono-meta inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] ${meta.badgeClass}`}
                >
                  <GateStatusIcon status={rule.status} />
                  <span>{meta.badgeLabel}</span>
                </span>
              </div>
              <h3 className="font-heading mt-2.5 text-[16.5px] font-semibold leading-snug text-[var(--color-ink)]">
                {rule.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--color-hero-sub)]">
                {rule.detail}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
