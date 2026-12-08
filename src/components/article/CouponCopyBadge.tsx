'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextWithFallback } from '@/lib/clipboard';

interface CouponCopyBadgeProps {
  code: string;
  note?: string;
}

export function CouponCopyBadge({ code, note }: CouponCopyBadgeProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await copyTextWithFallback(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="coupon-badge editorial-subbox flex flex-wrap items-center gap-x-2.5 gap-y-1 border border-dashed border-[var(--color-ink)] bg-[var(--bg-canvas)] px-3 py-2">
      <button
        type="button"
        onClick={handleCopy}
        className="font-mono-meta inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--color-amber)] hover:underline"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" />
            <span>{`COPIED: ${code}`}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>{`CODE: ${code}`}</span>
          </>
        )}
      </button>
      {note ? (
        <span className="text-[12px] text-[var(--color-muted)]">{note}</span>
      ) : null}
    </div>
  );
}
