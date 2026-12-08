import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAuthorBySlug,
  getGuideBySlug,
  getKeepReadingCards,
  getPillarBySlug,
  getToolBySlug,
  tools,
} from '@/data';
import { buildClusterNavCardList } from '@/lib/cluster-cards';
import { buildPageMetadata } from '@/lib/metadata';
import { buildToolJsonLd, safeJsonLdStringify } from '@/lib/schema';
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
import { CompatibilityGateBox } from '@/components/article/CompatibilityGateBox';
import { ShareArticleBar } from '@/components/article/ShareArticleBar';
import { InteractiveBuyerToolClient } from '@/components/tools/InteractiveBuyerToolClient';

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  return buildPageMetadata({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: `/tools/${tool.slug}`,
    ogType: 'article',
    imagePath: tool.heroImageUrl,
    imageAlt: tool.title,
    publishedTime: tool.publishedAt,
    modifiedTime: tool.updatedAt,
  });
}

export default async function ToolDetailPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    notFound();
  }

  const pillar = getPillarBySlug(tool.pillar);
  const author = getAuthorBySlug(tool.authorSlug);
  const reviewer = tool.reviewerSlug ? getAuthorBySlug(tool.reviewerSlug) : undefined;
  const parentGuide = getGuideBySlug(tool.clusterLinks.guideSlug);
  const clusterCards = buildClusterNavCardList(
    tool.clusterLinks,
    `/tools/${tool.slug}`,
    tool.vertical,
    parentGuide?.clusterLinks.reviewSlugs,
  );
  const keepReading = getKeepReadingCards(
    `/tools/${tool.slug}`,
    tool.pillar,
    3,
    tool.vertical,
    clusterCards.map((c) => c.href),
  );
  const jsonLd = buildToolJsonLd(tool);

  return (
    <article className="blog-article-page" data-category-skin={tool.categorySkin}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />

      <header className="article-header-shell blog-header-shell frame-reading pt-6 sm:pt-10">
        <ArticleRubric
          primaryLabel={pillar?.name ?? tool.pillar}
          primaryHref={`/topics/${tool.pillar}`}
          deskLabel="Interactive Buyer Tools"
          deskHref="/tools"
          kicker={tool.eyebrow}
        />

        <div className="article-header-copy">
          <h1 className="font-heading text-[32px] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--color-ink)] sm:text-[44px]">
            {tool.title}
          </h1>
          <p className="sapo-deck mt-3.5">{tool.sapo}</p>
        </div>

        <CredentialedByline
          author={author}
          reviewer={reviewer}
          updatedAt={tool.updatedAt}
          readTimeMinutes={tool.readTimeMinutes}
          showFtcDisclosure={true}
        />
      </header>

      {/* Above-the-fold zero-signup interactive buyer tool (strictly below FTC disclosure) */}
      <div className="frame-reading my-7">
        <InteractiveBuyerToolClient tool={tool} />
      </div>

      <figure className="blog-hero-figure frame-reading my-8">
        <EditorialArtwork
          preset={tool.heroArtworkPreset}
          imageUrl={tool.heroImageUrl}
          imageFit={tool.heroImageFit}
          imagePosition={tool.heroImagePosition}
          priority={true}
          alt={tool.title}
          specimenCode="INTERACTIVE BUYER TOOL"
          aspectClassName="hero-artwork-aspect aspect-[3/2]"
        />
        <figcaption className="font-mono-meta mt-2.5 text-[11px] leading-relaxed text-[var(--color-muted)]">
          {tool.heroCaption}
          {` Photo: Courtesy of ${tool.heroPhotoCredit}.`}
        </figcaption>
      </figure>

      <div className="blog-reading-shell frame-reading">
        <div className="rich-text my-7">
          <p className="drop-cap">{tool.introDropCapParagraph}</p>
        </div>

        <KeyTakeawaysBox items={tool.keyTakeaways} />

        {tool.compatibilityGate ? <CompatibilityGateBox gate={tool.compatibilityGate} /> : null}

        <MedicalDisclaimerBox text={tool.medicalDisclaimer} vertical={tool.vertical} />

        <div className="mt-10 space-y-12">
          {tool.sections.map((sec) => (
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

        {tool.studyFinding ? <StudyFindingCard study={tool.studyFinding} /> : null}

        <ClusterNavCards
          heading="AUDITED BUYING GUIDES & REVIEWS FOR THIS TOOL"
          cards={clusterCards}
        />

        <FaqAccordionSection faqs={tool.faqs} />

        <ShareArticleBar
          canonicalPath={`/tools/${tool.slug}`}
          title={tool.title}
          label="SHARE THIS INTERACTIVE CALCULATOR"
        />
      </div>

      <div className="mt-14">
        <KeepReadingGrid cards={keepReading} />
      </div>
    </article>
  );
}
