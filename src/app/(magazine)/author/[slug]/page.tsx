import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { authors, getArticlesByAuthor, getAuthorBySlug, siteConfig } from '@/data';
import { buildPageMetadata } from '@/lib/metadata';
import { buildAuthorJsonLd, safeJsonLdStringify } from '@/lib/schema';
import {
  BreadcrumbBar,
  formatEditorialDate,
} from '@/components/article/ArticleSharedBlocks';

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
}

const DESK_SEO_DESCRIPTIONS: Record<string, string> = {
  'formulation-coa-audit-desk':
    'Independent formulation desk auditing heavy-metal COAs, supplement labels, pet food guaranteed analyses, excipients, and cost-per-serving math.',
  'dermal-photobiology-desk':
    'Independent skincare desk reviewing FDA OTC mineral sunscreen actives, PA++++ UVA ratings, sensitizer-free INCI decks, and cost per 2 ml dose.',
  'hardware-specification-desk':
    'Hardware desk reviewing CarPlay AI boxes, 12V dual-zone fridges, UK IP44 LED mirrors, Wi-Fi touch lamps, GPS rotorcraft & low-EMF infrared saunas.',
  'unit-economics-evidence-desk':
    'Verification desk cross-checking primary NCBI PubMed trials, subgroup caveats, and standardized single-unit vs. multi-pack cost-per-dose math.',
};

export async function generateStaticParams() {
  return authors.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) return {};

  const seoDesc =
    DESK_SEO_DESCRIPTIONS[author.slug] ??
    `${author.shortBio}`.slice(0, 152);

  return buildPageMetadata({
    title: `${author.name} | ${siteConfig.name}`,
    description: seoDesc,
    path: `/author/${author.slug}`,
  });
}

export default async function AuthorProfilePage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) {
    notFound();
  }

  const { authored } = getArticlesByAuthor(author.slug);
  const jsonLd = buildAuthorJsonLd(author);

  return (
    <div className="frame-outer py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <BreadcrumbBar
        items={[
          { label: 'Home', href: '/' },
          { label: 'Audit Desks', href: '/about' },
          { label: author.name },
        ]}
      />

      <header className="editorial-section-bottom-rule grid gap-8 border-b border-[var(--color-border)] pb-10 lg:grid-cols-[96px_1fr]">
        <div
          data-testid="author-monogram-96"
          className="editorial-card font-heading flex h-[96px] w-[96px] shrink-0 items-center justify-center bg-[var(--bg-surface)] text-[32px] font-bold text-[var(--color-ink)]"
        >
          {author.initials}
        </div>

        <div>
          <p className="eyebrow mb-2">{author.role}</p>
          <h1 className="font-heading text-[34px] font-medium leading-tight text-[var(--color-ink)] sm:text-[46px]">
            {author.name}
          </h1>
          <p className="font-mono-meta mt-2 text-[12px] text-[var(--color-amber)]">
            {author.credentials}
          </p>

          <div className="mt-5 max-w-[760px] space-y-3 text-[17px] leading-relaxed text-[var(--color-hero-sub)]">
            {author.fullBio.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {author.verificationLinks.map((v) => (
              <a
                key={v.label}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="share-pill font-mono-meta inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink)] hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white"
              >
                <span>{v.label}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </header>

      <section className="grid gap-6 border-b border-[var(--color-border)] py-10 md:grid-cols-3">
        <div className="editorial-card bg-[var(--bg-surface)] p-6">
          <p className="eyebrow mb-3">VERIFICATION FRAMEWORKS</p>
          <ul className="space-y-2.5 text-[14px] leading-relaxed text-[var(--color-ink)]">
            {author.education.map((edu) => (
              <li key={edu} className="border-l-2 border-[var(--color-amber)] pl-3">
                {edu}
              </li>
            ))}
          </ul>
        </div>

        <div className="editorial-card bg-[var(--bg-surface)] p-6">
          <p className="eyebrow mb-3">AUDIT SPECIALTIES</p>
          <ul className="space-y-2 text-[14px] text-[var(--color-ink)]">
            {author.specialties.map((spec) => (
              <li key={spec} className="flex items-start gap-2">
                <span className="font-bold text-[var(--color-pro)]">✓</span>
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="editorial-card bg-[var(--bg-surface)] p-6">
          <p className="eyebrow mb-3">CONFLICT-OF-INTEREST FIREWALL</p>
          <p className="text-[14px] leading-relaxed text-[var(--color-hero-sub)]">
            {author.conflictOfInterestPolicy}
          </p>
        </div>
      </section>

      {authored.length > 0 ? (
        <section className="pt-12">
          <p className="eyebrow mb-1">AUTHORED DISPATCHES ({authored.length})</p>
          <h2 className="editorial-section-bottom-rule font-heading mb-6 border-b border-[var(--color-border)] pb-3 text-[26px] font-bold">
            Guides, Reviews &amp; Comparisons by {author.name}
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {authored.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="editorial-story-link editorial-card flex h-full flex-col justify-between bg-[var(--bg-surface)] p-6 hover:border-[var(--color-ink)]"
              >
                <div>
                  <p className="eyebrow mb-2 truncate !text-[10px]">{card.eyebrow}</p>
                  <div className="md:min-h-[49px]">
                    <h3 className="font-heading text-pretty text-[20px] font-semibold !leading-[1.22] text-[var(--color-ink)] md:line-clamp-2">
                      {card.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[14px] text-[var(--color-hero-sub)] md:line-clamp-3">
                    {card.sapo}
                  </p>
                </div>
                <span className="font-mono-meta mt-4 text-[11px] uppercase text-[var(--color-muted)]">
                  Updated {formatEditorialDate(card.updatedAt)} · {card.readTimeMinutes}m →
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
