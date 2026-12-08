'use client';

import { useState, useSyncExternalStore } from 'react';
import { Check, Link2 } from 'lucide-react';
import { canonicalUrl } from '@/data/site.config';
import { copyTextWithFallback } from '@/lib/clipboard';

interface ShareArticleBarProps {
  canonicalPath: string;
  title: string;
  label?: string;
}

const emptySubscribe = () => () => {};

export function ShareArticleBar({
  canonicalPath,
  title,
  label = 'SHARE THIS GUIDE',
}: ShareArticleBarProps) {
  const fallbackUrl = canonicalUrl(canonicalPath);
  const shareUrl = useSyncExternalStore(
    emptySubscribe,
    () => `${window.location.origin}${window.location.pathname}`,
    () => fallbackUrl
  );
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  async function handleCopyLink() {
    const liveUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : shareUrl;
    await copyTextWithFallback(liveUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="share-article-bar mt-12 flex flex-col justify-between gap-3.5 border-y border-[var(--color-border)] py-4 sm:flex-row sm:items-center sm:gap-4">
      <span className="eyebrow">{label}</span>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <a
          href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="share-pill font-mono-meta inline-flex items-center justify-center border border-[var(--color-border)] bg-[var(--bg-surface)] px-3 py-2 text-center text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white sm:py-1.5"
        >
          X / Post
        </a>
        <a
          href={`https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="share-pill font-mono-meta inline-flex items-center justify-center border border-[var(--color-border)] bg-[var(--bg-surface)] px-3 py-2 text-center text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white sm:py-1.5"
        >
          Reddit
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="share-pill font-mono-meta inline-flex items-center justify-center border border-[var(--color-border)] bg-[var(--bg-surface)] px-3 py-2 text-center text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white sm:py-1.5"
        >
          LinkedIn
        </a>
        <a
          href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
          className="share-pill font-mono-meta inline-flex items-center justify-center border border-[var(--color-border)] bg-[var(--bg-surface)] px-3 py-2 text-center text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white sm:py-1.5"
        >
          Email
        </a>
        <button
          type="button"
          onClick={handleCopyLink}
          className="share-pill font-mono-meta col-span-2 inline-flex items-center justify-center gap-1.5 border border-[var(--color-ink)] bg-[var(--bg-surface)] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-cta)] hover:bg-[var(--color-cta)] hover:text-white sm:col-span-1 sm:py-1.5"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copied ✓</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
