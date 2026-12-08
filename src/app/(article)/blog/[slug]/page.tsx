import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  blogs,
  getAuthorBySlug,
  getBlogBySlug,
  getGuideBySlug,
  getKeepReadingCards,
  getPillarBySlug,
} from '@/data';
import { buildClusterNavCardList } from '@/lib/cluster-cards';
import { buildPageMetadata, isUkRegionalSlug } from '@/lib/metadata';
import { buildBlogJsonLd, safeJsonLdStringify } from '@/lib/schema';
import { EditorialArtwork } from '@/components/visuals/EditorialArtwork';
import {
  ArticleRubric,
  ClusterNavCards,
  CredentialedByline,
  FaqAccordionSection,
  KeepReadingGrid,
  KeyTakeawaysBox,
  MedicalDisclaimerBox,
  StudyFindingCard,
} from '@/components/article/ArticleSharedBlocks';
import { ShareArticleBar } from '@/components/article/ShareArticleBar';

interface BlogPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return blogs.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);
  if (!blog) return {};

  return buildPageMetadata({
    title: blog.seoTitle,
    description: blog.seoDescription,
    path: `/blog/${blog.slug}`,
    ogType: 'article',
    locale: isUkRegionalSlug(blog.slug) ? 'en-GB' : 'en-US',
    imagePath: blog.heroImageUrl ?? '/og-editorial.png',
    imageAlt: blog.title,
    publishedTime: blog.publishedAt,
    modifiedTime: blog.updatedAt,
  });
}

export default async function BlogDetailPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);
  if (!blog) {
    notFound();
  }

  const pillar = getPillarBySlug(blog.pillar);
  const author = getAuthorBySlug(blog.authorSlug);
  const reviewer = blog.reviewerSlug ? getAuthorBySlug(blog.reviewerSlug) : undefined;
  const parentGuide = getGuideBySlug(blog.clusterLinks.guideSlug);
  const clusterCards = buildClusterNavCardList(
    blog.clusterLinks,
    `/blog/${blog.slug}`,
    blog.vertical,
    parentGuide?.clusterLinks.reviewSlugs,
  );
  const keepReading = getKeepReadingCards(
    `/blog/${blog.slug}`,
    blog.pillar,
    3,
    blog.vertical,
    clusterCards.map((c) => c.href),
  );
  const jsonLd = buildBlogJsonLd(blog);
  const skin =
    blog.categorySkin ?? (blog.vertical === 'gear' ? 'hobby-tech' : 'wellness');

  return (
    <article className="blog-article-page" data-category-skin={skin}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <header className="article-header-shell blog-header-shell frame-reading pt-6 sm:pt-10">
        <ArticleRubric
          primaryLabel={pillar?.name ?? blog.pillar}
          primaryHref={`/topics/${blog.pillar}`}
          deskLabel={
            blog.vertical === 'gear' ? 'Engineering & Architecture' : 'Science & Mechanisms'
          }
          deskHref="/blog"
          kicker={blog.eyebrow}
        />

        <div className="article-header-copy">
          <h1 className="font-heading text-[32px] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--color-ink)] sm:text-[44px]">
            {blog.title}
          </h1>
          <p className="sapo-deck mt-3.5">{blog.sapo}</p>
        </div>

        <CredentialedByline
          author={author}
          reviewer={reviewer}
          updatedAt={blog.updatedAt}
          readTimeMinutes={blog.readTimeMinutes}
          showFtcDisclosure={false}
        />
      </header>

      <figure className="blog-hero-figure frame-reading my-8">
        <EditorialArtwork
          preset={blog.heroArtworkPreset}
          imageUrl={blog.heroImageUrl}
          imageFit={blog.heroImageFit}
          imagePosition={blog.heroImagePosition}
          priority={true}
          alt={blog.title}
          specimenCode={
            blog.studyFinding
              ? `EVIDENCE BRIEF · ${blog.studyFinding.pmid}`
              : 'EVIDENCE BRIEF'
          }
          aspectClassName="hero-artwork-aspect aspect-[3/2]"
        />
        <figcaption className="font-mono-meta mt-2.5 text-[11px] leading-relaxed text-[var(--color-muted)]">
          {blog.heroCaption}
          {blog.heroImageUrl
            ? ` Photo: Courtesy of ${
                blog.heroPhotoCredit ??
                parentGuide?.heroPhotoCredit ??
                parentGuide?.products[0]?.brand ??
                'Manufacturer'
              }.`
            : ''}
        </figcaption>
      </figure>

      <div className="blog-reading-shell frame-reading">
        {/* Lead editorial prose opens cleanly under the hero plate before callout boxes */}
        <div className="rich-text my-7">
          <p className="drop-cap">{blog.introDropCapParagraph}</p>
        </div>

        <KeyTakeawaysBox items={blog.keyTakeaways} />

        <MedicalDisclaimerBox text={blog.medicalDisclaimer} vertical={blog.vertical} />

        <div className="mt-10 space-y-12">
          {blog.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="rich-text">
              <h2 className="font-heading mb-4 text-[24px] font-medium leading-tight text-[var(--color-ink)] sm:text-[29px]">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}

              {sec.callout ? (
                <div className="editorial-callout my-6 bg-[var(--bg-surface)] p-5">
                  <p className="eyebrow mb-1.5">{sec.callout.label}</p>
                  <p className="text-[16px] leading-relaxed text-[var(--color-ink)]">
                    {sec.callout.body}
                  </p>
                </div>
              ) : null}

              {sec.evidenceTable ? (
                <div className="my-7">
                  <p className="table-swipe-hint font-mono-meta mb-2 text-[10.5px] uppercase tracking-[0.08em] text-[var(--color-muted)] md:hidden">
                    ← Swipe to compare all specs →
                  </p>
                  <div className="editorial-card overflow-hidden bg-[var(--bg-surface)]">
                    <div className="font-mono-meta border-b border-[var(--color-border)] bg-[var(--bg-canvas)] px-4 py-2.5 text-[11px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      {sec.evidenceTable.caption}
                    </div>
                    <div className="editorial-table-scroll overflow-x-auto">
                      <table className="editorial-sticky-table w-full min-w-[520px] text-left text-[13.5px] md:min-w-0 lg:text-[14px]">
                        <thead>
                          <tr className="editorial-thead-row font-mono-meta bg-[var(--bg-surface)] text-[11px] uppercase">
                            {sec.evidenceTable.headers.map((h, hIdx) => (
                              <th
                                key={h}
                                className={`p-3.5 ${
                                  hIdx === 0
                                    ? 'sticky-col-head min-w-[145px] border-r border-[var(--color-border)] bg-[var(--bg-surface)] md:min-w-0 md:w-[27%]'
                                    : hIdx > 1
                                      ? 'border-l border-[var(--color-border)]'
                                      : ''
                                }`}
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.evidenceTable.rows.map((r, idx) => (
                            <tr key={idx} className="bg-[var(--bg-surface)]">
                              {r.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`p-3.5 align-top leading-relaxed ${
                                    cIdx === 0
                                      ? 'sticky-col-cell min-w-[145px] border-r border-[var(--color-border)] bg-[var(--bg-surface)] font-semibold text-[var(--color-ink)] md:min-w-0'
                                      : `${cIdx > 1 ? 'border-l border-[var(--color-border)] ' : ''}text-[var(--color-hero-sub)]`
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : null}
            </section>
          ))}
        </div>

        {blog.studyFinding ? <StudyFindingCard study={blog.studyFinding} /> : null}

        <ClusterNavCards
          heading={
            blog.vertical === 'gear'
              ? 'FROM ARCHITECTURE TO AUDITED HARDWARE'
              : 'FROM MECHANISM TO AUDITED PRODUCTS'
          }
          cards={clusterCards}
        />

        <FaqAccordionSection faqs={blog.faqs} />

        <ShareArticleBar
          canonicalPath={`/blog/${blog.slug}`}
          title={blog.title}
          label="SHARE THIS RESEARCH BRIEF"
        />
      </div>

      <div className="mt-14">
        <KeepReadingGrid cards={keepReading} />
      </div>
    </article>
  );
}
