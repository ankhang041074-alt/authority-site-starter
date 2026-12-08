'use client';

import { useState, type FormEvent } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { siteConfig } from '@/data/site.config';
import { copyTextWithFallback } from '@/lib/clipboard';

type TopicKey = 'coa' | 'partnership' | 'correction' | 'reader';

const TOPIC_LABELS: Record<TopicKey, string> = {
  coa: 'COA / Batch Lab Sheet Submission',
  partnership: 'B2B Affiliate & Commerce Partnership',
  correction: 'Price / Formula Update or Correction',
  reader: 'Reader Protocol / Specification Question',
};

function resolveTargetEmail(topic: TopicKey): string {
  if (topic === 'partnership') return siteConfig.partnershipsEmail;
  if (topic === 'coa' || topic === 'correction') return siteConfig.correctionsEmail;
  return siteConfig.contactEmail;
}

export function ContactDeskForm() {
  const [topic, setTopic] = useState<TopicKey>('partnership');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'mailto'>('idle');
  const [mailtoHref, setMailtoHref] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const targetEmail = resolveTargetEmail(topic);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const subject = `[${siteConfig.name}] ${TOPIC_LABELS[topic]} — ${name.trim()}`;
    const body = `Desk: ${TOPIC_LABELS[topic]}\nSender: ${name.trim()} (${email.trim()})\n\n${message.trim()}`;
    const fallbackMailto = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setMailtoHref(fallbackMailto);

    if (siteConfig.contactEndpoint) {
      setStatus('submitting');
      try {
        const res = await fetch(siteConfig.contactEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            topic,
            topicLabel: TOPIC_LABELS[topic],
            targetEmail,
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
          }),
        });
        if (res.ok) {
          setStatus('sent');
          return;
        }
      } catch {
        // Fall through cleanly to explicit mailto dispatch
      }
    }

    setStatus('mailto');
    if (typeof window !== 'undefined') {
      window.location.href = fallbackMailto;
    }
  }

  async function handleCopyAddress() {
    await copyTextWithFallback(targetEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  }

  if (status === 'sent' || status === 'mailto') {
    return (
      <div
        data-testid="contact-dispatch-confirmation"
        className="editorial-card space-y-4 bg-[var(--bg-surface)] p-6 sm:p-8"
      >
        <p className="eyebrow">
          {status === 'sent' ? 'DISPATCH DELIVERED ✓' : 'EMAIL CLIENT LAUNCHED · DIRECT ROUTE'}
        </p>
        <h2 className="font-heading text-[25px] text-[var(--color-ink)]">
          {status === 'sent'
            ? 'Your note has been delivered to our desk.'
            : `Routed directly to ${targetEmail}`}
        </h2>
        <p className="text-[15px] leading-relaxed text-[var(--color-hero-sub)]">
          {status === 'sent'
            ? 'COA documentation, partnership credentials, and pricing updates are reviewed within 48 business hours.'
            : 'We opened your default mail client with your formatted dispatch pre-addressed so zero partner messages are lost. Using browser webmail? Click below to open or copy the desk address directly.'}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a href={mailtoHref} className="btn-editorial-amber btn-buy-cta">
            <Mail className="h-4 w-4" />
            <span>Open Pre-Filled Email →</span>
          </a>
          <button
            type="button"
            onClick={handleCopyAddress}
            className="btn-editorial-secondary"
          >
            {copiedEmail ? (
              <>
                <Check className="h-4 w-4" />
                <span>Copied {targetEmail}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy {targetEmail}</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="editorial-card space-y-5 bg-[var(--bg-surface)] p-6 sm:p-8"
    >
      <div>
        <label
          htmlFor="contact-topic"
          className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em]"
        >
          Routing Desk
        </label>
        <select
          id="contact-topic"
          name="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value as TopicKey)}
          className="editorial-input w-full border border-[var(--color-border)] px-3.5 py-3 text-[15px] text-[var(--color-ink)] focus:border-[var(--color-cta)] focus:outline-none"
        >
          <option value="partnership">
            Affiliate &amp; Commerce Partnership (GoAffPro / Levanta / Impact / Direct)
          </option>
          <option value="coa">Submit Third-Party COA / Lab Sheet for Audit</option>
          <option value="correction">Report Price / Formula Change or Correction</option>
          <option value="reader">Reader Protocol or Specification Question</option>
        </select>
        <p className="font-mono-meta mt-1.5 text-[11px] text-[var(--color-muted)]">
          Direct route: <span className="text-[var(--color-ink)]">{targetEmail}</span>
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em]"
          >
            Your Name &amp; Organization
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="editorial-input w-full border border-[var(--color-border)] px-3.5 py-2.5 text-[15px] focus:border-[var(--color-cta)] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em]"
          >
            Reply Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="editorial-input w-full border border-[var(--color-border)] px-3.5 py-2.5 text-[15px] focus:border-[var(--color-cta)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="font-mono-meta mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em]"
        >
          Message / Affiliate Program / COA Links
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Include affiliate network details (GoAffPro/Levanta/Impact), ISO-17025 COA PDF links, or SKU pricing updates (${siteConfig.name} never sells paid rankings).`}
          className="editorial-input w-full border border-[var(--color-border)] p-3.5 text-[15px] focus:border-[var(--color-cta)] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="btn-editorial-amber btn-buy-cta"
      >
        {status === 'submitting' ? 'Routing Dispatch…' : 'Send to Desk →'}
      </button>
    </form>
  );
}
