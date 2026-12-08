import type { Metadata } from 'next';
import Link from 'next/link';
import { isNoindexDeploy, siteConfig } from '@/data/site.config';

export const metadata: Metadata = {
  title: {
    absolute: `404 Page Not Found | ${siteConfig.name}`,
  },
  description:
    'The requested product audit, comparison, or specification dispatch has moved. Browse our active buying guides or return to the front desk.',
  robots: {
    index: false,
    follow: !isNoindexDeploy,
  },
};

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center px-6 py-20">
      <div className="editorial-card max-w-[560px] bg-[var(--bg-surface)] p-8 sm:p-12">
        <p className="eyebrow mb-3">ERROR 404 · DISPATCH NOT FOUND</p>
        <h1 className="font-heading text-[36px] leading-tight text-[var(--color-ink)]">
          This protocol or product audit has moved.
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--color-hero-sub)]">
          Explore our active specification-audited buying guides or return to the {siteConfig.name} front desk.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="btn-editorial-primary">
            ← Front Desk
          </Link>
          <Link href="/guides" className="btn-editorial-secondary">
            Browse Buying Guides →
          </Link>
        </div>
      </div>
    </main>
  );
}
