'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/data/site.config';

const NEWSLETTER_OPTIN_KEY = 'ff_newsletter_optin_email';

type NewsletterStatus = 'idle' | 'submitting' | 'subscribed' | 'preview' | 'error';

export interface NewsletterBandProps {
  latestIssueNumber?: string;
  latestIssueSlug?: string;
  latestIssueSubject?: string;
  verifiedDealPills?: string[];
}

const DEFAULT_DEAL_PILLS: string[] = [...siteConfig.newsletterHighlightPills];

export function NewsletterBand({
  latestIssueNumber = '01',
  latestIssueSlug = '',
  latestIssueSubject,
  verifiedDealPills = DEFAULT_DEAL_PILLS,
}: NewsletterBandProps = {}) {
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [status, setStatus] = useState<NewsletterStatus>('idle');

  const resolvedPills =
    verifiedDealPills.length > 0 ? verifiedDealPills : DEFAULT_DEAL_PILLS;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) return;

    setSubmittedEmail(cleanEmail);

    if (!siteConfig.newsletterEndpoint) {
      try {
        window.localStorage.setItem(NEWSLETTER_OPTIN_KEY, cleanEmail);
      } catch {
        // ignore storage restrictions
      }
      setStatus('preview');
      setEmail('');
      return;
    }

    setStatus('submitting');
    try {
      const res = await fetch(siteConfig.newsletterEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          list: siteConfig.newsletterName,
          sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/',
        }),
      });
      if (res.status === 503) {
        try {
          window.localStorage.setItem(NEWSLETTER_OPTIN_KEY, cleanEmail);
        } catch {
          // ignore storage restrictions
        }
        setStatus('preview');
        setEmail('');
        return;
      }
      if (!res.ok) {
        setStatus('error');
        return;
      }
      try {
        window.localStorage.setItem(NEWSLETTER_OPTIN_KEY, cleanEmail);
      } catch {
        // ignore storage restrictions
      }
      setStatus('subscribed');
      setEmail('');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="dark-band-surface newsletter-band bg-[var(--bg-dark)] py-16 text-white sm:py-20"
    >
      <div className="frame-outer">
        <div className="grid gap-10 lg:grid-cols-[1.22fr_1fr] lg:items-center">
          <div className="min-w-0">
            <p className="eyebrow mb-3">
              {`${siteConfig.newsletterName.toUpperCase()} · ≥15% PRICE DROPS & CART-TESTED CODES`}
            </p>
            <h2
              id="newsletter-heading"
              className="font-heading text-[28px] font-bold leading-[1.15] text-white sm:text-[36px]"
            >
              Real direct-store markdowns &amp; cart-tested codes—
              <span className="italic">zero</span> expired coupon spam.
            </h2>
            <p className="mt-4 max-w-[580px] text-[15.5px] leading-relaxed text-[var(--color-on-dark-muted)]">
              {siteConfig.newsletterTagline}
            </p>

            {/* Live Cart-Verified Proof Strip */}
            <div
              data-testid="newsletter-verified-pills"
              className="mt-5 flex flex-wrap items-center gap-1.5"
            >
              <span className="font-mono-meta mr-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-300">
                Verified Active:
              </span>
              {resolvedPills.map((pill) => (
                <span
                  key={pill}
                  className="font-mono-meta rounded-[3px] border border-white/20 bg-white/[0.06] px-2 py-0.5 text-[10.5px] text-white/90"
                >
                  {pill}
                </span>
              ))}
            </div>

            {/* Sample Issue Preview CTA (Proof Before Subscribing) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px] text-[var(--color-on-dark-muted)]">
              <span>Inspect before subscribing:</span>
              <Link
                href={`/dispatch/${latestIssueSlug}`}
                data-testid="newsletter-sample-issue-link"
                title={latestIssueSubject}
                className="font-mono-meta text-[11.5px] font-bold uppercase tracking-[0.08em] text-amber-300 underline decoration-amber-300/50 underline-offset-4 transition-colors hover:text-white"
              >
                {`Read Sample Issue #${latestIssueNumber} →`}
              </Link>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <Link
                href="/dispatch"
                className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-white/75 transition-colors hover:text-white"
              >
                All Issues
              </Link>
            </div>
          </div>

          <div className="newsletter-form-col min-w-0 lg:border-l lg:border-white/20 lg:pl-8">
            {status === 'subscribed' ? (
              <div
                data-testid="newsletter-inline-confirmation"
                data-newsletter-state="subscribed"
                className="newsletter-confirmed border border-white/25 bg-white/5 p-6"
              >
                <p className="eyebrow mb-1">SUBSCRIPTION CONFIRMED ✓</p>
                <p className="font-heading text-[21px] text-white">
                  {submittedEmail} is subscribed to {siteConfig.newsletterName}.
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-on-dark-muted)]">
                  Watch your inbox this Friday for our next brief of ≥15% verified direct-store markdowns, newly audited #1 picks, and cart-tested reader codes—zero third-party list sharing and 1-click unsubscribe anytime.
                </p>
              </div>
            ) : status === 'preview' ? (
              <div
                data-testid="newsletter-inline-confirmation"
                data-newsletter-state="preview-offline"
                className="newsletter-confirmed border border-white/25 bg-white/5 p-6"
              >
                <p className="eyebrow mb-1">LOCAL PREVIEW · ENDPOINT NOT CONNECTED</p>
                <p className="font-heading text-[21px] text-white">
                  Server mailing-list delivery is offline in this preview build.
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-on-dark-muted)]">
                  No newsletter endpoint is configured yet, so {submittedEmail} was saved locally in your browser only and was not sent to an external server. Reach our editorial desk anytime via{' '}
                  <Link href="/contact" className="underline text-white hover:opacity-80">
                    Contact &amp; Corrections
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-3.5 rounded-[4px] border border-white/20 bg-white/[0.04] p-5 sm:p-6"
              >
                <p className="font-mono-meta text-[10px] font-bold uppercase tracking-[0.13em] text-amber-300">
                  FREE FRIDAY DISPATCH · NO POPUPS OR DAILY SPAM
                </p>
                <label
                  htmlFor="ritualist-email"
                  className="block text-[14.5px] font-medium leading-snug text-white"
                >
                  Where should we send verified deal &amp; audit alerts?
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="ritualist-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    placeholder="you@email.com"
                    className="newsletter-input min-w-0 flex-1 border border-white/25 bg-[var(--bg-dark-input)] px-4 py-3.5 text-[15px] text-white placeholder:text-white/45 focus:border-white/70 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="btn-editorial-amber newsletter-submit whitespace-nowrap px-6 py-3.5"
                  >
                    {status === 'submitting' ? 'Registering…' : 'Get Free Alerts →'}
                  </button>
                </div>
                {status === 'error' ? (
                  <p
                    role="alert"
                    data-testid="newsletter-error-notice"
                    className="font-mono-meta text-[11.5px] text-amber-300"
                  >
                    Subscription request could not be completed. Please try again or email {siteConfig.contactEmail}.
                  </p>
                ) : null}
                <p className="font-mono-meta flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-white/70">
                  <span>✓ 1x weekly Friday brief</span>
                  <span>✓ Cart-tested codes only</span>
                  <span>✓ 1-click unsubscribe</span>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
