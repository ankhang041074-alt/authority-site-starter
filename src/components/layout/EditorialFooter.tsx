import Link from 'next/link';
import { siteConfig, withBasePath } from '@/data/site.config';
import { authors } from '@/data/authors';
import { BrandCrestMark } from '@/components/visuals/BrandCrestMark';

export function EditorialFooter() {
  const llmsHref = withBasePath('/llms.txt');
  const sitemapHref = withBasePath('/sitemap.xml');
  const robotsHref = withBasePath('/robots.txt');

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--bg-canvas)] pt-14 pb-16 text-[var(--color-ink)]">
      <div className="frame-outer">
        <div className="grid gap-10 border-b border-[var(--color-border)] pb-12 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="brand-wordmark font-heading inline-flex items-center gap-2.5 text-[26px] font-bold tracking-[0.06em] uppercase text-[var(--color-ink)]"
            >
              <BrandCrestMark className="h-6 w-6 shrink-0" />
              <span>{siteConfig.wordmark}</span>
            </Link>
            <p className="font-mono-meta mt-1.5 text-[11px] uppercase tracking-[0.14em] text-[var(--color-amber)]">
              {siteConfig.mastheadOriginLine}
            </p>
            <p className="mt-4 max-w-[380px] text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
              Independent product and specification journalism grounded in published heavy-metal COA checks, technical material audits, primary PubMed citations, and normalized unit-cost math.
            </p>
          </div>

          <div>
            <p className="eyebrow mb-4">THE 4 PILLARS</p>
            <ul className="space-y-2.5 text-[14px]">
              {siteConfig.pillars.map((pillar) => (
                <li key={pillar.slug}>
                  <Link
                    href={`/topics/${pillar.slug}`}
                    className="transition-colors hover:text-[var(--color-amber)]"
                  >
                    <span className="font-mono-meta mr-1.5 text-[11px] text-[var(--color-muted)]">
                      {pillar.indexNumber}
                    </span>
                    {pillar.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">EDITORIAL INDEX</p>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link href="/guides" className="hover:text-[var(--color-amber)]">
                  Flagship Buying Guides
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-[var(--color-amber)]">
                  Single-Product Reviews
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[var(--color-amber)]">
                  Head-to-Head Comparisons
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[var(--color-amber)]">
                  Evidence &amp; Mechanisms
                </Link>
              </li>
              <li>
                <Link href="/tools" className="hover:text-[var(--color-amber)]">
                  Interactive Buyer Tools
                </Link>
              </li>
              <li>
                <Link href="/dispatch" className="hover:text-[var(--color-amber)]">
                  {siteConfig.newsletterName} Archive
                </Link>
              </li>
              {authors.slice(0, 2).map((a) => (
                <li key={a.slug}>
                  <Link href={`/author/${a.slug}`} className="hover:text-[var(--color-amber)]">
                    {a.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">TRUST &amp; LEGAL</p>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link href="/about" className="hover:text-[var(--color-amber)]">
                  About the Audit Desk
                </Link>
              </li>
              <li>
                <Link href="/editorial-standards" className="hover:text-[var(--color-amber)]">
                  Editorial &amp; COA Standards
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure" className="hover:text-[var(--color-amber)]">
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/media-kit" className="hover:text-[var(--color-amber)]">
                  B2B Media Kit &amp; Charter
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--color-amber)]">
                  Contact &amp; Corrections
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--color-amber)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--color-amber)]">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 grid gap-6 text-[12px] leading-relaxed text-[var(--color-muted)] lg:grid-cols-[2fr_1fr]">
          <div className="space-y-2">
            <p>{siteConfig.ftcDisclosureShort}</p>
            <p>{siteConfig.medicalDisclaimerDefault}</p>
          </div>
          <div className="font-mono-meta flex flex-col justify-between text-[11px] lg:items-end lg:text-right">
            <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
            <p className="mt-2">
              <Link href="/privacy" className="underline hover:text-[var(--color-ink)]">
                Privacy
              </Link>
              {' · '}
              <Link href="/terms" className="underline hover:text-[var(--color-ink)]">
                Terms
              </Link>
              {' · '}
              <a href={sitemapHref} className="underline hover:text-[var(--color-ink)]">
                Sitemap XML
              </a>
              {' · '}
              <a href={robotsHref} className="underline hover:text-[var(--color-ink)]">
                Robots
              </a>
              {' · '}
              <a href={llmsHref} className="underline hover:text-[var(--color-ink)]">
                LLMs.txt
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
