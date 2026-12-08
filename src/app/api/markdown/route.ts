import type { NextRequest } from 'next/server';
import {
  authors,
  blogs,
  comparisons,
  getAllBlogs,
  getAllComparisons,
  getAllGuides,
  getAllReviews,
  getAllTools,
  getArticlesByAuthor,
  getAuthorBySlug,
  getBlogBySlug,
  getComparisonBySlug,
  getGuideBySlug,
  getPillarBySlug,
  getReviewBySlug,
  getToolBySlug,
  guides,
  reviews,
  siteConfig,
  tools,
} from '@/data';
import {
  calculateProductUnitCost,
  computeUnitEconomicsLeaderboard,
} from '@/data/affiliate-links.helper';
import { dispatches, getDispatchBySlug } from '@/data/dispatches';
import { getToolReferenceFormula } from '@/data/tools';
import { canonicalUrl, isNoindexDeploy } from '@/data/site.config';
import { formatProductDisplayName } from '@/lib/product-name';
import type {
  BlogArticle,
  CompareArticle,
  GuideArticle,
  InteractiveToolArticle,
  ReviewArticle,
} from '@/types/editorial';

function escCell(val: string): string {
  return val.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function mdTableSeparator(columnCount: number): string {
  return `| ${Array.from({ length: Math.max(1, columnCount) }, () => ':---').join(' | ')} |`;
}

function normalizePath(rawPath: string | null): string {
  if (!rawPath) return '/';
  let decoded = rawPath.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep raw string if percent-encoding is malformed
  }
  const withoutQuery = decoded.split('?')[0].split('#')[0];
  const withLeadingSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  const cleaned = withLeadingSlash.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

function markdownResponse(body: string, status = 200): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'text/markdown; charset=utf-8',
    Vary: 'Accept',
    'Cache-Control':
      status === 404
        ? 'public, s-maxage=60, stale-while-revalidate=300'
        : 'public, s-maxage=900, stale-while-revalidate=86400',
  };
  if (status === 404 || isNoindexDeploy) {
    headers['X-Robots-Tag'] = 'noindex, nofollow';
  }
  return new Response(body, { status, headers });
}

function renderHomeMarkdown(): string {
  const allGuides = getAllGuides();
  const allReviews = getAllReviews();
  const allComparisons = getAllComparisons();
  const allBlogs = getAllBlogs();
  const totalSkus = allGuides.reduce((acc, g) => acc + g.products.length, 0);

  const winnerRows = allGuides.map((g) => {
    const top =
      g.products.find((p) => p.id === g.editorsPickSpotlight.productId) ??
      g.products[0];
    const unitCost = top ? calculateProductUnitCost(top).formattedUnitCost : null;
    const specFallback = top?.quickTelemetryTiles?.[0]?.value ?? top?.durableOwnershipNote ?? '—';
    const keyMetric = unitCost ?? specFallback;
    const skinLabel =
      g.categorySkin === 'auto-tech'
        ? 'Auto & Cockpit'
        : g.categorySkin === 'hobby-tech'
          ? 'RC & Hobby Tech'
          : g.categorySkin === 'smart-home'
            ? 'Smart Home'
            : g.categorySkin === 'outdoor-field'
              ? 'Outdoor & Field'
              : getPillarBySlug(g.pillar)?.name ?? g.pillar;
    const codeLabel =
      top?.couponVerified && top.couponCode ? `Code: ${top.couponCode}` : '—';
    const scoreLabel =
      typeof top?.overallScore === 'number' ? `${top.overallScore.toFixed(1)}/10` : 'Audited';
    const topLabel = top ? formatProductDisplayName(top.brand, top.name) : '';
    return `| [${escCell(g.title)}](${canonicalUrl(`/guides/${g.slug}`)}) | ${escCell(skinLabel)} | ${escCell(topLabel)} | ${scoreLabel} | ${escCell(top?.priceDisplay ?? `$${top?.price ?? ''}`)} | ${escCell(keyMetric)} | ${escCell(codeLabel)} |`;
  });

  return [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.mastheadOriginLine}. ${siteConfig.heroSubcopy}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/')}`,
    `- **Audited SKUs:** ${totalSkus} across ${allGuides.length} Buying Guides, ${allReviews.length} Single-Product Reviews, ${getAllTools().length} Interactive Buyer Calculators, ${allComparisons.length} Comparisons, and ${allBlogs.length} Mechanism & Engineering Briefs`,
    `- **Machine Discovery:** [llms.txt](${canonicalUrl('/llms.txt')}) · [llms-full.txt](${canonicalUrl('/llms-full.txt')}) · [agents.md](${canonicalUrl('/agents.md')}) · [sitemap.xml](${siteConfig.domain}/sitemap.xml)`,
    '',
    '## #1 Ranked Picks Across Audited Categories',
    '',
    '| Guide | Department | #1 Winner | Score | Price | Key Spec / Unit Metric | Reader Code |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    ...winnerRows,
    '',
    '## Core Research Pillars',
    ...siteConfig.pillars.map(
      (p) => `- [${p.name}](${canonicalUrl(`/topics/${p.slug}`)}) — ${p.tagline}`,
    ),
    '',
    '## Institutional Audit Desks',
    ...authors.map(
      (a) => `- [${a.name}](${canonicalUrl(`/author/${a.slug}`)}) — ${a.role} (${a.credentials})`,
    ),
    '',
    '## Flagship Buying Guides',
    ...allGuides.map((g) => {
      const top = g.products[0];
      const topLabel = top ? formatProductDisplayName(top.brand, top.name) : '';
      return `- [${g.title}](${canonicalUrl(`/guides/${g.slug}`)}) — #1: ${topLabel} (${top?.priceDisplay ?? `$${top?.price}`}) · Updated ${g.updatedAt}`;
    }),
    '',
    '## Standalone Single-Product Reviews',
    ...allReviews.map((r) => {
      const score =
        typeof r.product.overallScore === 'number'
          ? `${r.product.overallScore.toFixed(1)}/10`
          : 'Audited';
      return `- [${r.title}](${canonicalUrl(`/reviews/${r.slug}`)}) — ${score} · ${r.product.priceDisplay ?? `$${r.product.price}`} · Updated ${r.updatedAt}`;
    }),
    '',
    '## Head-to-Head Comparisons',
    ...allComparisons.map(
      (c) => `- [${c.title}](${canonicalUrl(`/compare/${c.slug}`)}) — ${c.sapo}`,
    ),
    '',
    '## Mechanism & Engineering Briefs',
    ...allBlogs.map(
      (b) =>
        `- [${b.title}](${canonicalUrl(`/blog/${b.slug}`)}) — ${b.sapo}${b.studyFinding ? ` (${b.studyFinding.pmid})` : ''}`,
    ),
    '',
    '## Interactive Buyer Calculators & Fitment Checkers',
    ...getAllTools().map(
      (t) =>
        `- [${t.title}](${canonicalUrl(`/tools/${t.slug}`)}) — ${t.sapo} · Updated ${t.updatedAt}`,
    ),
    '',
    `_${siteConfig.ftcDisclosureShort}_`,
  ].join('\n');
}

function renderGuidesIndexMarkdown(): string {
  const allGuides = getAllGuides();
  return [
    `# Buying Guides — ${siteConfig.name}`,
    '',
    `Canonical: ${canonicalUrl('/guides')}`,
    '',
    'Independent buying guides auditing heavy-metal COAs, INCI & hardware telemetry specifications, PubMed literature, and normalized cost per dose.',
    '',
    '| Guide | Pillar | #1 Ranked Pick | Audit Score | Updated |',
    '| :--- | :--- | :--- | :--- | :--- |',
    ...allGuides.map((g) => {
      const top = g.products[0];
      const topLabel = top ? formatProductDisplayName(top.brand, top.name) : '';
      return `| [${escCell(g.title)}](${canonicalUrl(`/guides/${g.slug}`)}) | ${escCell(g.pillar)} | ${escCell(topLabel)} | ${typeof top?.overallScore === 'number' ? `${top.overallScore.toFixed(1)}/10` : 'Audited'} | ${g.updatedAt} |`;
    }),
  ].join('\n');
}

function renderReviewsIndexMarkdown(): string {
  const allReviews = getAllReviews();
  return [
    `# Single-Product Reviews — ${siteConfig.name}`,
    '',
    `Canonical: ${canonicalUrl('/reviews')}`,
    '',
    'Standalone single-SKU independent reviews auditing heavy-metal COAs, physical labels, hardware compatibility gates, weighted scorecards, and real checkout pricing.',
    '',
    '| Review | Brand & Model | SKU | Audit Score | Price | Updated |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
    ...allReviews.map(
      (r) =>
        `| [${escCell(r.title)}](${canonicalUrl(`/reviews/${r.slug}`)}) | ${escCell(formatProductDisplayName(r.product.brand, r.product.name))} | ${escCell(r.product.sku ?? '—')} | ${typeof r.product.overallScore === 'number' ? `${r.product.overallScore.toFixed(1)}/10` : 'Audited'} | ${escCell(r.product.priceDisplay ?? `$${r.product.price.toFixed(2)}`)} | ${r.updatedAt} |`,
    ),
  ].join('\n');
}

function renderReviewMarkdown(review: ReviewArticle): string {
  const author = getAuthorBySlug(review.authorSlug);
  const reviewer =
    review.reviewerSlug && review.reviewerSlug !== review.authorSlug
      ? getAuthorBySlug(review.reviewerSlug)
      : undefined;
  const p = review.product;
  const unitCost = calculateProductUnitCost(p).formattedUnitCost;
  const lines: string[] = [
    `# ${review.title}`,
    '',
    `> ${review.sapo}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/reviews/${review.slug}`)}`,
    `- **Audit Desk:** ${author ? `[${author.name}](${canonicalUrl(`/author/${author.slug}`)})` : siteConfig.name}${reviewer ? ` | **Reviewed By:** [${reviewer.name}](${canonicalUrl(`/author/${reviewer.slug}`)})` : ''}`,
    `- **Published:** ${review.publishedAt} | **Updated:** ${review.updatedAt} | **Read Time:** ${review.readTimeMinutes} min`,
    `- **Product:** ${formatProductDisplayName(p.brand, p.name)}${p.sku ? ` | **SKU:** ${p.sku}` : ''}${p.mpn ? ` | **MPN:** ${p.mpn}` : ''}`,
    `- **Audit Score:** ${typeof p.overallScore === 'number' ? `${p.overallScore.toFixed(1)}/10` : 'Audited'} | **Price:** ${p.priceDisplay ?? `$${p.price.toFixed(2)}`}${unitCost ? ` | **Unit Metric:** ${unitCost}` : ''}`,
    '',
    `_${siteConfig.ftcDisclosureShort}_`,
    '',
    `## Executive Verdict — ${review.executiveVerdict.kicker}`,
    '',
    `**${review.executiveVerdict.headline}**`,
    '',
    review.executiveVerdict.rationale,
    '',
    `- **Decisive Metric:** ${review.executiveVerdict.decisiveMetric}`,
    ...(p.couponVerified && p.couponCode
      ? [
          `- **Verified Reader Code:** \`${p.couponCode}\`${p.couponNote ? ` — ${p.couponNote}` : ''}`,
        ]
      : []),
    ...(p.ctas.length > 0
      ? [
          '',
          '## Direct Store Links',
          ...p.ctas.map(
            (cta) =>
              `- [${cta.label}](${cta.url})${cta.priceHint ? ` (${cta.priceHint})` : ''}`,
          ),
        ]
      : []),
  ];

  if (p.scoreBreakdown && p.scoreBreakdown.length > 0) {
    lines.push('', '## Weighted Criteria Scorecard', '');
    lines.push('| Criterion | Weight | Score |');
    lines.push('| :--- | :--- | :--- |');
    for (const metric of p.scoreBreakdown) {
      lines.push(
        `| ${escCell(metric.label)} | ${typeof metric.weight === 'number' ? `${metric.weight}%` : '—'} | ${metric.score.toFixed(1)}/10 |`,
      );
    }
  }

  if (p.specs.length > 0) {
    lines.push('', '## Key Specifications');
    for (const spec of p.specs) {
      lines.push(`- **${spec.label}:** ${spec.value}`);
    }
  }

  if (p.buyItIf || p.skipItIf) {
    lines.push('');
    if (p.buyItIf) lines.push(`- **Buy It If:** ${p.buyItIf}`);
    if (p.skipItIf) lines.push(`- **Skip It If:** ${p.skipItIf}`);
  }

  lines.push('', '## Strengths & Limitations', '', '**Strengths:**', ...p.pros.map((x) => `- ${x}`));
  lines.push('', '**Limitations:**', ...p.cons.map((x) => `- ${x}`));

  if (review.compatibilityGate && review.compatibilityGate.rules.length > 0) {
    lines.push('', `## Compatibility Gate — ${review.compatibilityGate.heading}`);
    for (const rule of review.compatibilityGate.rules) {
      lines.push(`- **[${rule.status.toUpperCase()}] ${rule.title}:** ${rule.detail}`);
    }
  }

  if (review.beforeYouCheckout && review.beforeYouCheckout.items.length > 0) {
    lines.push('', `## Before You Checkout — ${review.beforeYouCheckout.heading}`);
    for (const item of review.beforeYouCheckout.items) {
      lines.push(`- **${item.label}:** ${item.value}`);
    }
  }

  lines.push(
    '',
    '## Key Takeaways',
    ...review.keyTakeaways.map((item, idx) => `${idx + 1}. ${item}`),
    '',
    review.introDropCapParagraph,
  );

  for (const sec of review.sections) {
    lines.push('', `## ${sec.heading}`);
    for (const para of sec.paragraphs) {
      lines.push('', para);
    }
    if (sec.callout) {
      lines.push('', `> **${sec.callout.label}:** ${sec.callout.body}`);
    }
    if (sec.evidenceTable) {
      lines.push('', `**${sec.evidenceTable.caption}**`, '');
      lines.push(`| ${sec.evidenceTable.headers.map(escCell).join(' | ')} |`);
      lines.push(mdTableSeparator(sec.evidenceTable.headers.length));
      for (const row of sec.evidenceTable.rows) {
        lines.push(`| ${row.map(escCell).join(' | ')} |`);
      }
    }
  }

  if (review.ownerFeedback) {
    lines.push('', `## Real-World Owner Feedback — ${review.ownerFeedback.heading}`);
    lines.push('', `_${review.ownerFeedback.contextNote}_`);
    lines.push('', '**What Owners Praise:**', ...review.ownerFeedback.praise.map((x) => `- ${x}`));
    lines.push('', '**Recurring Complaints:**', ...review.ownerFeedback.complaints.map((x) => `- ${x}`));
  }

  if (review.alternatives.length > 0) {
    lines.push('', '## Honest Alternatives');
    for (const alt of review.alternatives) {
      lines.push(
        `- **${alt.name}**${alt.href ? ` (${canonicalUrl(alt.href)})` : ''}: ${alt.summary}`,
      );
    }
  }

  if (review.studyFinding) {
    const extraCitations = Array.from(
      new Set(
        (review.studyFinding.additionalCitations ?? []).filter(
          (u) => u && u !== review.studyFinding!.pubmedUrl,
        ),
      ),
    );
    lines.push(
      '',
      '## Primary Evidence Citation',
      `- **Study:** ${review.studyFinding.studyTitle} (${review.studyFinding.journal}, ${review.studyFinding.year})`,
      `- **PMID:** ${review.studyFinding.pmid} — ${review.studyFinding.pubmedUrl}`,
      ...(extraCitations.length > 0
        ? [`- **Supporting PubMed Citations:** ${extraCitations.join(' · ')}`]
        : []),
      `- **Finding:** ${review.studyFinding.keyFinding}`,
      `- **Limitations:** ${review.studyFinding.limitations}`,
    );
  }

  lines.push(
    '',
    `## ${review.bottomLine.heading}`,
    ...review.bottomLine.paragraphs.map((para) => `\n${para}`),
  );

  if (review.faqs.length > 0) {
    lines.push('', '## Frequently Asked Questions');
    for (const faq of review.faqs) {
      lines.push('', `### ${faq.question}`, '', faq.answer);
    }
  }

  lines.push(
    '',
    '## Related Cluster Pages',
    `- Parent Buying Guide: ${canonicalUrl(`/guides/${review.clusterLinks.guideSlug}`)}`,
    `- Head-to-Head Comparison: ${canonicalUrl(`/compare/${review.clusterLinks.compareSlug}`)}`,
    `- Evidence / Engineering Brief: ${canonicalUrl(`/blog/${review.clusterLinks.blogSlug}`)}`,
    ...(review.clusterLinks.reviewSlugs ?? []).map(
      (s) => `- Sibling Single-Product Review: ${canonicalUrl(`/reviews/${s}`)}`,
    ),
    ...(review.clusterLinks.extraCompareSlugs ?? []).map(
      (s) => `- Additional Comparison: ${canonicalUrl(`/compare/${s}`)}`,
    ),
    ...(review.clusterLinks.extraBlogSlugs ?? []).map(
      (s) => `- Additional Brief: ${canonicalUrl(`/blog/${s}`)}`,
    ),
    '',
    `_${review.medicalDisclaimer}_`,
  );

  return lines.join('\n');
}

function renderCompareIndexMarkdown(): string {
  const allComparisons = getAllComparisons();
  return [
    `# Head-to-Head Comparisons — ${siteConfig.name}`,
    '',
    `Canonical: ${canonicalUrl('/compare')}`,
    '',
    '| Comparison | Contender A | Contender B | Updated |',
    '| :--- | :--- | :--- | :--- |',
    ...allComparisons.map(
      (c) =>
        `| [${escCell(c.title)}](${canonicalUrl(`/compare/${c.slug}`)}) | ${escCell(formatProductDisplayName(c.contenderA.brand, c.contenderA.name))} (${escCell(c.contenderA.priceDisplay)}) | ${escCell(formatProductDisplayName(c.contenderB.brand, c.contenderB.name))} (${escCell(c.contenderB.priceDisplay)}) | ${c.updatedAt} |`,
    ),
  ].join('\n');
}

function renderBlogIndexMarkdown(): string {
  const allBlogs = getAllBlogs();
  return [
    `# Evidence, Mechanism & Engineering Briefs — ${siteConfig.name}`,
    '',
    `Canonical: ${canonicalUrl('/blog')}`,
    '',
    ...allBlogs.map(
      (b) =>
        `- [${b.title}](${canonicalUrl(`/blog/${b.slug}`)}) — ${b.sapo}${b.studyFinding ? ` · Primary Citation: ${b.studyFinding.pmid} (${b.studyFinding.pubmedUrl})` : ''}`,
    ),
  ].join('\n');
}

function renderGuideMarkdown(guide: GuideArticle): string {
  const author = getAuthorBySlug(guide.authorSlug);
  const reviewer =
    guide.reviewerSlug && guide.reviewerSlug !== guide.authorSlug
      ? getAuthorBySlug(guide.reviewerSlug)
      : undefined;
  const leaderboard = computeUnitEconomicsLeaderboard(guide);
  const lines: string[] = [
    `# ${guide.title}`,
    '',
    `> ${guide.sapo}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/guides/${guide.slug}`)}`,
    `- **Audit Desk:** ${author ? `[${author.name}](${canonicalUrl(`/author/${author.slug}`)})` : siteConfig.name}${reviewer ? ` | **Reviewed By:** [${reviewer.name}](${canonicalUrl(`/author/${reviewer.slug}`)})` : ''}`,
    `- **Published:** ${guide.publishedAt} | **Updated:** ${guide.updatedAt} | **Read Time:** ${guide.readTimeMinutes} min`,
    `- **Scope:** ${guide.testingStatLine}`,
    '',
    `## Answer Capsule — ${guide.editorsPickSpotlight.kicker}`,
    '',
    `**${guide.editorsPickSpotlight.headline}**`,
    '',
    guide.editorsPickSpotlight.rationale,
    '',
    `- **Decisive Metric:** ${guide.editorsPickSpotlight.decisiveMetric}`,
    '',
    '## Key Takeaways',
    ...guide.keyTakeaways.map((item, idx) => `${idx + 1}. ${item}`),
  ];

  if (guide.buyingDecision) {
    lines.push('', `## ${guide.buyingDecision.heading}`, '', guide.buyingDecision.intro, '');
    for (const opt of guide.buyingDecision.options) {
      lines.push(`- **${opt.label}:** ${opt.detail}`);
    }
    if (guide.buyingDecision.note) {
      lines.push('', `_${guide.buyingDecision.note}_`);
    }
  }

  if (guide.compatibilityGate && guide.compatibilityGate.rules.length > 0) {
    lines.push('', `## Compatibility Gate — ${guide.compatibilityGate.heading}`);
    for (const rule of guide.compatibilityGate.rules) {
      lines.push(`- **[${rule.status.toUpperCase()}] ${rule.title}:** ${rule.detail}`);
    }
  }

  if (guide.beforeYouCheckout && guide.beforeYouCheckout.items.length > 0) {
    lines.push('', `## Before You Checkout — ${guide.beforeYouCheckout.heading}`);
    for (const item of guide.beforeYouCheckout.items) {
      lines.push(`- **${item.label}:** ${item.value}`);
    }
  }

  lines.push('', '## Ranked Contenders Summary', '');
  lines.push('| Rank | Product | Award | Audit Score | Price | Key Unit / Spec |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const p of guide.products) {
    const unitCost = calculateProductUnitCost(p).formattedUnitCost ?? '—';
    lines.push(
      `| #${p.rank} | ${escCell(formatProductDisplayName(p.brand, p.name))} | ${escCell(p.bestForBadge)} | ${typeof p.overallScore === 'number' ? `${p.overallScore.toFixed(1)}/10` : '—'} | ${escCell(p.priceDisplay ?? `$${p.price.toFixed(2)}`)} | ${escCell(unitCost)} |`,
    );
  }

  lines.push('', '## Detailed Product Audits');
  for (const p of guide.products) {
    const unitCost = calculateProductUnitCost(p).formattedUnitCost;
    lines.push(
      '',
      `### #${p.rank}. ${formatProductDisplayName(p.brand, p.name)} — ${p.bestForBadge}`,
      '',
      `- **Score:** ${typeof p.overallScore === 'number' ? `${p.overallScore.toFixed(1)}/10` : 'Audited'} | **Price:** ${p.priceDisplay ?? `$${p.price.toFixed(2)}`}${unitCost ? ` | **Unit Metric:** ${unitCost}` : ''}${p.sku ? ` | **SKU:** ${p.sku}` : ''}${p.mpn ? ` | **MPN:** ${p.mpn}` : ''}`,
      `- **Summary:** ${p.subtitle}`,
    );
    if (p.buyItIf) lines.push(`- **Buy It If:** ${p.buyItIf}`);
    if (p.skipItIf) lines.push(`- **Skip It If:** ${p.skipItIf}`);
    lines.push(`- **Verdict (${p.verdictType}):** ${p.verdictDetail}`, '', p.whyWeLikeIt);
    for (const para of p.editorialParagraphs ?? []) {
      if (para.trim()) {
        lines.push('', para);
      }
    }
    if (p.testerLog) {
      lines.push('', `> ${p.testerLog}`);
    }
    if (p.specs.length > 0) {
      lines.push('', '**Key Specifications:**');
      for (const s of p.specs) {
        lines.push(`- ${s.label}: ${s.value}`);
      }
    }
    lines.push('', '**Strengths:**', ...p.pros.map((x) => `- ${x}`));
    lines.push('', '**Limitations:**', ...p.cons.map((x) => `- ${x}`));
  }

  if (leaderboard.length > 0) {
    lines.push('', '## Cost-per-Dose Unit Economics Leaderboard', '');
    lines.push('| Rank | Product | Container Price | Servings | Cost per Serving |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const row of leaderboard) {
      lines.push(
        `| #${row.rank} | ${escCell(formatProductDisplayName(row.brand, row.name))} | $${row.containerPrice.toFixed(2)} | ${row.servingsPerContainer} ${escCell(row.servingUnitLabel)} | $${row.costPerServing.toFixed(2)} / ${escCell(row.servingUnitLabel)} |`,
      );
    }
  }

  if (guide.hardwareComparisonMatrix && guide.hardwareComparisonMatrix.rows.length > 0) {
    const m = guide.hardwareComparisonMatrix;
    lines.push('', `## ${m.heading}`, '');
    lines.push(`| Model | ${m.columns.map(escCell).join(' | ')} |`);
    lines.push(mdTableSeparator(m.columns.length + 1));
    for (const row of m.rows) {
      lines.push(`| ${escCell(row.modelName)} | ${row.values.map(escCell).join(' | ')} |`);
    }
  }

  if (guide.studyFinding) {
    const extraCitations = Array.from(
      new Set(
        (guide.studyFinding.additionalCitations ?? []).filter(
          (u) => u && u !== guide.studyFinding!.pubmedUrl,
        ),
      ),
    );
    lines.push(
      '',
      '## Primary Evidence Citation',
      `- **Study:** ${guide.studyFinding.studyTitle} (${guide.studyFinding.journal}, ${guide.studyFinding.year})`,
      `- **PMID:** ${guide.studyFinding.pmid} — ${guide.studyFinding.pubmedUrl}`,
      ...(extraCitations.length > 0
        ? [`- **Supporting PubMed Citations:** ${extraCitations.join(' · ')}`]
        : []),
      `- **Finding:** ${guide.studyFinding.keyFinding}`,
      `- **Limitations:** ${guide.studyFinding.limitations}`,
    );
  }

  if (guide.testingMethodology.sources && guide.testingMethodology.sources.length > 0) {
    lines.push('', '## Sources Checked');
    for (const src of guide.testingMethodology.sources) {
      lines.push(`- [${src.label}](${src.url})`);
    }
  }

  if (guide.ownerFeedback) {
    lines.push('', `## Real-World Owner Feedback — ${guide.ownerFeedback.heading}`);
    lines.push('', `_${guide.ownerFeedback.contextNote}_`);
    lines.push('', '**What Owners Praise:**', ...guide.ownerFeedback.praise.map((x) => `- ${x}`));
    lines.push('', '**Recurring Complaints:**', ...guide.ownerFeedback.complaints.map((x) => `- ${x}`));
  }

  lines.push('', `## ${guide.bottomLine.heading}`, ...guide.bottomLine.paragraphs.map((p) => `\n${p}`));

  if (guide.faqs.length > 0) {
    lines.push('', '## Frequently Asked Questions');
    for (const faq of guide.faqs) {
      lines.push('', `### ${faq.question}`, '', faq.answer);
    }
  }

  lines.push(
    '',
    '## Related Cluster Pages',
    ...(guide.clusterLinks.reviewSlugs ?? []).map(
      (s) => `- Standalone Single-Product Review: ${canonicalUrl(`/reviews/${s}`)}`,
    ),
    `- Comparison: ${canonicalUrl(`/compare/${guide.clusterLinks.compareSlug}`)}`,
    ...(guide.clusterLinks.extraCompareSlugs ?? []).map(
      (s) => `- Additional Comparison: ${canonicalUrl(`/compare/${s}`)}`,
    ),
    `- Mechanism / Engineering Brief: ${canonicalUrl(`/blog/${guide.clusterLinks.blogSlug}`)}`,
    ...(guide.clusterLinks.extraBlogSlugs ?? []).map(
      (s) => `- Additional Brief: ${canonicalUrl(`/blog/${s}`)}`,
    ),
    '',
    `_${guide.medicalDisclaimer}_`,
  );

  return lines.join('\n');
}

function renderCompareMarkdown(compare: CompareArticle): string {
  const author = getAuthorBySlug(compare.authorSlug);
  const reviewer =
    compare.reviewerSlug && compare.reviewerSlug !== compare.authorSlug
      ? getAuthorBySlug(compare.reviewerSlug)
      : undefined;
  const verdict = compare.quickVerdictSummary ?? compare.finalVerdict.paragraphs[0] ?? compare.sapo;
  const lines: string[] = [
    `# ${compare.title}`,
    '',
    `> ${compare.sapo}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/compare/${compare.slug}`)}`,
    `- **Audit Desk:** ${author ? `[${author.name}](${canonicalUrl(`/author/${author.slug}`)})` : siteConfig.name}${reviewer ? ` | **Reviewed By:** [${reviewer.name}](${canonicalUrl(`/author/${reviewer.slug}`)})` : ''}`,
    `- **Updated:** ${compare.updatedAt} | **Read Time:** ${compare.readTimeMinutes} min`,
    '',
    '## Executive Verdict',
    '',
    verdict,
    '',
    '## Contenders At a Glance',
    '',
    '| Attribute | Contender A | Contender B |',
    '| :--- | :--- | :--- |',
    `| Brand & Model | ${escCell(formatProductDisplayName(compare.contenderA.brand, compare.contenderA.name))} | ${escCell(formatProductDisplayName(compare.contenderB.brand, compare.contenderB.name))} |`,
    `| Badge | ${escCell(compare.contenderA.badge)} | ${escCell(compare.contenderB.badge)} |`,
    `| Price | ${escCell(compare.contenderA.priceDisplay)} | ${escCell(compare.contenderB.priceDisplay)} |`,
    `| Key Metric | ${escCell(compare.contenderA.unitMetric)} | ${escCell(compare.contenderB.unitMetric)} |`,
    `| Audit Score | ${escCell(compare.contenderA.labScore)} | ${escCell(compare.contenderB.labScore)} |`,
    `| Best For | ${escCell(compare.contenderA.bestFor)} | ${escCell(compare.contenderB.bestFor)} |`,
    ...(compare.contenderA.sku || compare.contenderB.sku
      ? [`| SKU | ${escCell(compare.contenderA.sku ?? '—')} | ${escCell(compare.contenderB.sku ?? '—')} |`]
      : []),
    ...(compare.contenderA.mpn || compare.contenderB.mpn
      ? [`| MPN | ${escCell(compare.contenderA.mpn ?? '—')} | ${escCell(compare.contenderB.mpn ?? '—')} |`]
      : []),
    '',
    '## Overview',
    '',
    compare.introDropCapParagraph,
    ...compare.introParagraphs.flatMap((para) => (para.trim() ? ['', para] : [])),
    '',
    '## Head-to-Head Specification Matrix',
    '',
    `| Criterion | ${escCell(compare.contenderA.name)} | ${escCell(compare.contenderB.name)} | Edge |`,
    mdTableSeparator(4),
    ...compare.headToHeadRows.map(
      (r) =>
        `| ${escCell(r.criterion)} | ${escCell(r.contenderAValue)} | ${escCell(r.contenderBValue)} | ${r.winner === 'A' ? escCell(compare.contenderA.name) : r.winner === 'B' ? escCell(compare.contenderB.name) : 'Tie'} |`,
    ),
    ...(compare.ingredientSpotlights.length > 0
      ? [
          '',
          '## Key Mechanisms & Engineering Spotlights',
          ...compare.ingredientSpotlights.flatMap((spot) => [
            '',
            `### ${spot.tag} — ${spot.title}`,
            '',
            spot.mechanism,
            '',
            `- **${spot.advantageNote}**`,
          ]),
        ]
      : []),
    '',
    '## Side-by-Side Strengths & Limitations',
    '',
    `### ${formatProductDisplayName(compare.contenderA.brand, compare.contenderA.name)}`,
    '**Strengths:**',
    ...compare.prosCons.contenderA.pros.map((item) => `- ${item}`),
    '**Limitations:**',
    ...compare.prosCons.contenderA.cons.map((item) => `- ${item}`),
    '',
    `### ${formatProductDisplayName(compare.contenderB.brand, compare.contenderB.name)}`,
    '**Strengths:**',
    ...compare.prosCons.contenderB.pros.map((item) => `- ${item}`),
    '**Limitations:**',
    ...compare.prosCons.contenderB.cons.map((item) => `- ${item}`),
    '',
    '## Decision Matrix',
    `### Choose ${compare.contenderA.name} If:`,
    ...compare.chooseThisIf.chooseA.map((item) => `- ${item}`),
    '',
    `### Choose ${compare.contenderB.name} If:`,
    ...compare.chooseThisIf.chooseB.map((item) => `- ${item}`),
    '',
    `## ${compare.finalVerdict.heading}`,
    ...compare.finalVerdict.paragraphs.map((p) => `\n${p}`),
  ];

  if (compare.faqs.length > 0) {
    lines.push('', '## Frequently Asked Questions');
    for (const faq of compare.faqs) {
      lines.push('', `### ${faq.question}`, '', faq.answer);
    }
  }

  const parentGuideForReviews = getGuideBySlug(compare.clusterLinks.guideSlug);
  const compareReviewSlugs =
    compare.clusterLinks.reviewSlugs && compare.clusterLinks.reviewSlugs.length > 0
      ? compare.clusterLinks.reviewSlugs
      : (parentGuideForReviews?.clusterLinks.reviewSlugs ?? []);
  lines.push(
    '',
    '## Related Cluster Pages',
    `- Flagship Guide: ${canonicalUrl(`/guides/${compare.clusterLinks.guideSlug}`)}`,
    ...compareReviewSlugs.map(
      (s) => `- Standalone Single-Product Review: ${canonicalUrl(`/reviews/${s}`)}`,
    ),
    `- Mechanism / Engineering Brief: ${canonicalUrl(`/blog/${compare.clusterLinks.blogSlug}`)}`,
    ...(compare.clusterLinks.extraCompareSlugs ?? []).map(
      (s) => `- Additional Comparison: ${canonicalUrl(`/compare/${s}`)}`,
    ),
    ...(compare.clusterLinks.extraBlogSlugs ?? []).map(
      (s) => `- Additional Brief: ${canonicalUrl(`/blog/${s}`)}`,
    ),
  );

  return lines.join('\n');
}

function renderBlogMarkdown(blog: BlogArticle): string {
  const author = getAuthorBySlug(blog.authorSlug);
  const reviewer =
    blog.reviewerSlug && blog.reviewerSlug !== blog.authorSlug
      ? getAuthorBySlug(blog.reviewerSlug)
      : undefined;
  const lines: string[] = [
    `# ${blog.title}`,
    '',
    `> ${blog.sapo}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/blog/${blog.slug}`)}`,
    `- **Audit Desk:** ${author ? `[${author.name}](${canonicalUrl(`/author/${author.slug}`)})` : siteConfig.name}${reviewer ? ` | **Reviewed By:** [${reviewer.name}](${canonicalUrl(`/author/${reviewer.slug}`)})` : ''}`,
    `- **Published:** ${blog.publishedAt} | **Updated:** ${blog.updatedAt} | **Read Time:** ${blog.readTimeMinutes} min`,
    '',
    blog.introDropCapParagraph,
    '',
    '## Key Takeaways',
    ...blog.keyTakeaways.map((k, idx) => `${idx + 1}. ${k}`),
  ];

  for (const sec of blog.sections) {
    lines.push('', `## ${sec.heading}`);
    for (const p of sec.paragraphs) {
      lines.push('', p);
    }
    if (sec.callout) {
      lines.push('', `> **${sec.callout.label}:** ${sec.callout.body}`);
    }
    if (sec.evidenceTable) {
      lines.push('', `**${sec.evidenceTable.caption}**`, '');
      lines.push(`| ${sec.evidenceTable.headers.map(escCell).join(' | ')} |`);
      lines.push(mdTableSeparator(sec.evidenceTable.headers.length));
      for (const row of sec.evidenceTable.rows) {
        lines.push(`| ${row.map(escCell).join(' | ')} |`);
      }
    }
  }

  if (blog.studyFinding) {
    const extraCitations = Array.from(
      new Set(
        (blog.studyFinding.additionalCitations ?? []).filter(
          (u) => u && u !== blog.studyFinding!.pubmedUrl,
        ),
      ),
    );
    lines.push(
      '',
      '## Primary PubMed Citation',
      `- **Study:** ${blog.studyFinding.studyTitle} (${blog.studyFinding.journal}, ${blog.studyFinding.year})`,
      `- **PMID:** ${blog.studyFinding.pmid} — ${blog.studyFinding.pubmedUrl}`,
      ...(extraCitations.length > 0
        ? [`- **Supporting PubMed Citations:** ${extraCitations.join(' · ')}`]
        : []),
      `- **Finding:** ${blog.studyFinding.keyFinding}`,
      `- **Limitations:** ${blog.studyFinding.limitations}`,
    );
  }

  if (blog.faqs.length > 0) {
    lines.push('', '## Frequently Asked Questions');
    for (const faq of blog.faqs) {
      lines.push('', `### ${faq.question}`, '', faq.answer);
    }
  }

  const parentGuideForBlogReviews = getGuideBySlug(blog.clusterLinks.guideSlug);
  const blogReviewSlugs =
    blog.clusterLinks.reviewSlugs && blog.clusterLinks.reviewSlugs.length > 0
      ? blog.clusterLinks.reviewSlugs
      : (parentGuideForBlogReviews?.clusterLinks.reviewSlugs ?? []);
  lines.push(
    '',
    '## Related Cluster Pages',
    `- Flagship Guide: ${canonicalUrl(`/guides/${blog.clusterLinks.guideSlug}`)}`,
    ...blogReviewSlugs.map(
      (s) => `- Standalone Single-Product Review: ${canonicalUrl(`/reviews/${s}`)}`,
    ),
    `- Head-to-Head Comparison: ${canonicalUrl(`/compare/${blog.clusterLinks.compareSlug}`)}`,
    ...(blog.clusterLinks.extraCompareSlugs ?? []).map(
      (s) => `- Additional Comparison: ${canonicalUrl(`/compare/${s}`)}`,
    ),
    ...(blog.clusterLinks.extraBlogSlugs ?? []).map(
      (s) => `- Additional Brief: ${canonicalUrl(`/blog/${s}`)}`,
    ),
    '',
    `_${blog.medicalDisclaimer}_`,
  );

  return lines.join('\n');
}

function renderTopicMarkdown(slug: string): string | null {
  const pillar = getPillarBySlug(slug);
  if (!pillar) return null;
  const pGuides = getAllGuides(pillar.slug);
  const pReviews = getAllReviews(pillar.slug);
  const pCompares = getAllComparisons(pillar.slug);
  const pBlogs = getAllBlogs(pillar.slug);

  return [
    `# ${pillar.name} Buying Guides & Spec Audits — ${siteConfig.name}`,
    '',
    `> ${pillar.description}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/topics/${pillar.slug}`)}`,
    `- **Editorial Focus:** ${pillar.editorialFocus}`,
    '',
    '## Flagship Buying Guides',
    ...pGuides.map(
      (g) => `- [${g.title}](${canonicalUrl(`/guides/${g.slug}`)}) — ${g.sapo}`,
    ),
    ...(pReviews.length > 0
      ? [
          '',
          '## Standalone Single-Product Reviews',
          ...pReviews.map(
            (r) => `- [${r.title}](${canonicalUrl(`/reviews/${r.slug}`)}) — ${r.sapo}`,
          ),
        ]
      : []),
    '',
    '## Head-to-Head Comparisons',
    ...pCompares.map(
      (c) => `- [${c.title}](${canonicalUrl(`/compare/${c.slug}`)}) — ${c.sapo}`,
    ),
    '',
    '## Evidence & Engineering Briefs',
    ...pBlogs.map(
      (b) => `- [${b.title}](${canonicalUrl(`/blog/${b.slug}`)}) — ${b.sapo}`,
    ),
  ].join('\n');
}

function renderAuthorMarkdown(slug: string): string | null {
  const author = getAuthorBySlug(slug);
  if (!author) return null;
  const { authored } = getArticlesByAuthor(author.slug);

  return [
    `# ${author.name}`,
    '',
    `> ${author.role} — ${author.credentials}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/author/${author.slug}`)}`,
    `- **Conflict-of-Interest Policy:** ${author.conflictOfInterestPolicy}`,
    '',
    ...author.fullBio.flatMap((p) => [p, '']),
    '## Verification Frameworks',
    ...author.education.map((e) => `- ${e}`),
    '',
    '## Audit Specialties',
    ...author.specialties.map((s) => `- ${s}`),
    '',
    `## Authored Dispatches (${authored.length})`,
    ...authored.map(
      (c) => `- [${c.title}](${canonicalUrl(c.href)}) — Updated ${c.updatedAt}`,
    ),
  ].join('\n');
}

function renderAboutMarkdown(): string {
  return [
    `# About ${siteConfig.name}`,
    '',
    `> ${siteConfig.mastheadOriginLine}. ${siteConfig.heroSubcopy}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/about')}`,
    `- **Editorial Contact:** ${siteConfig.contactEmail}`,
    `- **Partnerships Contact:** ${siteConfig.partnershipsEmail}`,
    `- **Corrections Contact:** ${siteConfig.correctionsEmail}`,
    '',
    '## Three Non-Negotiable Rules',
    '1. **No Contaminant Screening, No #1 Rank:** Ingestible marine and mineral contenders must document USA cGMP, NSF, or ISO-17025 contaminant testing—with public lot portals weighted above on-request COAs.',
    '2. **Unit-Cost Transparency:** Every consumable guide exposes cost per clinical dose alongside 30-day spend and multi-pack bundle tiers; durable hardware guides audit telemetry, compatibility gates, and ownership economics.',
    '3. **Timestamped Corrections:** MSRP changes, formula updates, and specification revisions are logged publicly on affected pages.',
    '',
    '## Institutional Audit Desks',
    ...authors.map(
      (a) => `- [${a.name}](${canonicalUrl(`/author/${a.slug}`)}) — ${a.shortBio}`,
    ),
  ].join('\n');
}

function renderEditorialStandardsMarkdown(): string {
  return [
    `# Editorial Standards & COA Firewall — ${siteConfig.name}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/editorial-standards')}`,
    `- **Corrections Desk:** ${siteConfig.correctionsEmail} (48-hour SLA on verified catalog & COA updates)`,
    '',
    '## 6-Module Publishing Charter',
    '1. **Specification & Catalog Verification:** Every SKU is audited directly against current manufacturer specification sheets, Supplement/Drug Facts panels, container net weights, and live direct-to-consumer bundle tiers.',
    '2. **COA & Contaminant Screening:** Marine botanicals, chelated minerals, and hydration powders are evaluated against published ISO/IEC 17025 heavy-metal panels (Pb, As, Cd, Hg), NSF Certified for Sport / Informed-Sport registries, and USP <232>/<2232> impurity benchmarks.',
    '3. **Commercial & Affiliate Firewall:** Rankings and 1–10 audit scores are locked independently of affiliate commission percentages. Unverified coupon codes and placeholder links are strictly prohibited.',
    '4. **Primary Literature Grading:** Clinical claims cite verifiable NCBI PubMed PMIDs alongside sample size, human RCT vs. preclinical design, and funding caveats.',
    '5. **Accountability & Public Corrections:** MSRP, formulation, and SKU updates carry visible timestamps.',
    '6. **Institutional Transparency:** Research is attributed honestly to specialized institutional audit desks—zero fabricated MD/PhD personas.',
  ].join('\n');
}

function renderAffiliateDisclosureMarkdown(): string {
  return [
    `# Affiliate & Commercial Disclosure — ${siteConfig.name}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/affiliate-disclosure')}`,
    `- **Partnerships Contact:** ${siteConfig.partnershipsEmail}`,
    '',
    `> ${siteConfig.ftcDisclosureShort}`,
    '',
    '## Key Commercial Integrity Rules (FTC 16 CFR Part 255)',
    '1. **Zero Extra Cost:** Qualifying referral commissions never increase retail checkout pricing.',
    '2. **Editorial Firewall:** Rankings and 1–10 audit scores are locked strictly on COA transparency, technical specifications, and unit math. Unpartnered contenders receive clean canonical retail URLs with zero placeholder tags.',
    '3. **Markup & Coupons:** Outbound commercial CTAs carry `rel="sponsored noopener"` and `referrerPolicy="strict-origin-when-cross-origin"`. Promo codes appear strictly when partner-issued and verified.',
  ].join('\n');
}

function renderMediaKitMarkdown(): string {
  const { architectureSnapshot, partnerStandards, editorialCalendar } = siteConfig.mediaKit;
  return [
    `# B2B Media Kit & Brand-Safety Charter — ${siteConfig.name}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/media-kit')}`,
    `- **Partnerships Desk:** ${siteConfig.partnershipsEmail}`,
    '',
    '## Publisher Architecture',
    ...architectureSnapshot.map((s) => `- **${s.metric} — ${s.label}:** ${s.detail}`),
    '',
    '## Partner & Brand-Safety Standards',
    ...partnerStandards.map((s) => `- **${s.label}:** ${s.value}`),
    '',
    '## 12-Month Editorial Calendar',
    '| Month | Pillar | Focus |',
    '| :--- | :--- | :--- |',
    ...editorialCalendar.map((r) => `| ${escCell(r.month)} | ${escCell(r.pillar)} | ${escCell(r.theme)} |`),
  ].join('\n');
}

function renderContactMarkdown(): string {
  return [
    `# Contact ${siteConfig.name}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/contact')}`,
    `- **B2B Affiliate & Brand Partnerships:** ${siteConfig.partnershipsEmail}`,
    `- **COA Submissions & Price Corrections (48h SLA):** ${siteConfig.correctionsEmail}`,
    `- **Editorial & Reader Desk:** ${siteConfig.contactEmail}`,
    '',
    siteConfig.testingDeskAddress,
  ].join('\n');
}

function renderPrivacyMarkdown(): string {
  return [
    `# Privacy Policy — ${siteConfig.name}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/privacy')}`,
    `- **Privacy & Data Deletion Requests:** ${siteConfig.contactEmail} (15 business-day turnaround)`,
    '',
    '1. **Data Minimization:** Read-only product specification & COA publication requiring no user account or cross-site behavioral ad trackers.',
    '2. **Direct Correspondence:** Contact inquiries and newsletter signups are used strictly for their requested purpose and are never sold or brokered.',
    '3. **Cookieless Analytics & Browser-Scoped Attribution:** Production routes run privacy-focused, cookieless `@vercel/analytics` for aggregate pageview metrics without setting third-party advertising cookies or building cross-site user profiles. Paid-search click IDs (`gclid`, `wbraid`, `gbraid`, `msclkid`) are stored solely in ephemeral `sessionStorage` (`ff_affiliate_click_attribution_v1`) and cleared when the browser tab closes.',
    '4. **US State Privacy Rights:** Supports CCPA/CPRA and state access/deletion requests via email.',
    '5. **UK & EEA Privacy Rights (UK/EU GDPR):** Processes voluntary email/newsletter data under consent and edge security logs under legitimate interests; supports access, rectification, erasure, restriction, portability, objection, consent withdrawal, and ICO/EEA supervisory authority complaint rights.',
  ].join('\n');
}

function renderTermsMarkdown(): string {
  return [
    `# Terms of Use — ${siteConfig.name}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/terms')}`,
    `- **Corrections Desk:** ${siteConfig.correctionsEmail}`,
    '',
    '1. **Informational Only (No Medical Advice):** Supplement, COA, skincare, thermal, and hardware audits are for educational comparison only and do not constitute medical advice or FDA-evaluated claims.',
    '2. **Live Merchant Pricing Governs:** Retail prices, bundles, shipping, and stock status shown inside the destination merchant checkout cart always govern purchase terms.',
    `3. **Intellectual Property:** Original scoring frameworks and comparative prose belong to ${siteConfig.name}; product trademarks and courtesy packshots belong to their respective owners.`,
  ].join('\n');
}

function renderDispatchIndexMarkdown(): string {
  return [
    `# ${siteConfig.newsletterName} — Public Archive | ${siteConfig.name}`,
    '',
    `- **Canonical URL:** ${canonicalUrl('/dispatch')}`,
    '',
    siteConfig.newsletterTagline,
    '',
    ...dispatches.map(
      (d) =>
        `- [Issue #${d.issueNumber}: ${d.subject}](${canonicalUrl(`/dispatch/${d.slug}`)}) (${d.publishedAt}, ${d.readTimeMinutes} min) — ${d.summary}`,
    ),
  ].join('\n');
}

function renderDispatchIssueMarkdown(slug: string): string | null {
  const issue = getDispatchBySlug(slug);
  if (!issue) return null;
  const lines: string[] = [
    `# ${issue.subject}`,
    '',
    `> ${issue.summary}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/dispatch/${issue.slug}`)}`,
    `- **Desk:** ${issue.deskName} | **Published:** ${issue.publishedAt} | **Read Time:** ${issue.readTimeMinutes} min`,
    `- **Full Buying Guide:** ${canonicalUrl(issue.guidePath)}`,
    '',
    `_${siteConfig.ftcDisclosureShort}_`,
  ];
  if (issue.couponCode) {
    lines.push('', `- **Verified Reader Code:** \`${issue.couponCode}\`${issue.couponNote ? ` — ${issue.couponNote}` : ''}`);
  }
  for (const sec of issue.sections) {
    lines.push('', `## ${sec.heading}`);
    for (const para of sec.paragraphs ?? []) {
      lines.push('', para);
    }
    for (const bullet of sec.bullets ?? []) {
      lines.push(`- **${bullet.label}:** ${bullet.detail}`);
    }
  }
  return lines.join('\n');
}

function renderToolsIndexMarkdown(): string {
  const allTools = getAllTools();
  return [
    `# Interactive Buyer Calculators & Fitment Checkers — ${siteConfig.name}`,
    '',
    `Canonical: ${canonicalUrl('/tools')}`,
    '',
    'Free, zero-signup interactive calculators and vehicle/spec compatibility checkers backed by verified direct-store pricing and transparent engineering methodology.',
    '',
    '| Interactive Tool | Pillar | Verified SKUs | Updated |',
    '| :--- | :--- | :--- | :--- |',
    ...allTools.map(
      (t) =>
        `| [${escCell(t.title)}](${canonicalUrl(`/tools/${t.slug}`)}) | ${escCell(t.pillar)} | ${t.productOptions.length} | ${t.updatedAt} |`,
    ),
  ].join('\n');
}

function renderToolMarkdown(tool: InteractiveToolArticle): string {
  const author = getAuthorBySlug(tool.authorSlug);
  const reviewer =
    tool.reviewerSlug && tool.reviewerSlug !== tool.authorSlug
      ? getAuthorBySlug(tool.reviewerSlug)
      : undefined;
  const refFormula = getToolReferenceFormula(tool.toolKind);
  const lines: string[] = [
    `# ${tool.title}`,
    '',
    `> ${tool.sapo}`,
    '',
    `- **Canonical URL:** ${canonicalUrl(`/tools/${tool.slug}`)}`,
    `- **Interactive Web App:** Open in browser for live calculations (${canonicalUrl(`/tools/${tool.slug}`)})`,
    `- **Audit Desk:** ${author ? `[${author.name}](${canonicalUrl(`/author/${author.slug}`)})` : siteConfig.name}${reviewer ? ` | **Reviewed By:** [${reviewer.name}](${canonicalUrl(`/author/${reviewer.slug}`)})` : ''}`,
    `- **Published:** ${tool.publishedAt} | **Updated:** ${tool.updatedAt} | **Read Time:** ${tool.readTimeMinutes} min`,
    '',
    `_${siteConfig.ftcDisclosureShort}_`,
    '',
    '## Reference Formula & Verified Baseline',
    `- **Deterministic Formula:** ${refFormula.formula}`,
    `- **Verified Baseline:** ${refFormula.baseline}`,
    '',
    '## Key Takeaways',
    ...tool.keyTakeaways.map((item) => `- ${item}`),
    '',
    '## Verified Matched SKUs',
    ...tool.productOptions.map(
      (opt) =>
        `- **${opt.brand} ${opt.name}** (${opt.badge}) — ${opt.priceDisplay}${opt.netAfterCodeDisplay ? ` (${opt.netAfterCodeDisplay})` : ''} · ${opt.keyMetric} · [Store Link](${opt.ctaUrl})${opt.couponVerified && opt.couponCode ? ` · Verified Code: \`${opt.couponCode}\`` : ''}`,
    ),
  ];

  if (tool.compatibilityGate && tool.compatibilityGate.rules.length > 0) {
    lines.push('', `## Compatibility Gate — ${tool.compatibilityGate.heading}`);
    for (const rule of tool.compatibilityGate.rules) {
      lines.push(`- **[${rule.status.toUpperCase()}] ${rule.title}:** ${rule.detail}`);
    }
  }

  lines.push('', '## Methodology & Engineering Formulas', '', tool.introDropCapParagraph);
  for (const sec of tool.sections) {
    lines.push('', `### ${sec.heading}`);
    for (const para of sec.paragraphs) {
      lines.push('', para);
    }
    if (sec.callout) {
      lines.push('', `> **${sec.callout.label}:** ${sec.callout.body}`);
    }
    if (sec.evidenceTable) {
      lines.push('', `**${sec.evidenceTable.caption}**`, '');
      lines.push(`| ${sec.evidenceTable.headers.map(escCell).join(' | ')} |`);
      lines.push(mdTableSeparator(sec.evidenceTable.headers.length));
      for (const row of sec.evidenceTable.rows) {
        lines.push(`| ${row.map(escCell).join(' | ')} |`);
      }
    }
  }

  if (tool.studyFinding) {
    lines.push(
      '',
      '## Primary Literature Citation',
      `- **${tool.studyFinding.studyTitle}** (${tool.studyFinding.journal}, ${tool.studyFinding.year}) — ${tool.studyFinding.pmid} (${tool.studyFinding.pubmedUrl})`,
    );
  }

  if (tool.faqs.length > 0) {
    lines.push('', '## Frequently Asked Questions');
    for (const faq of tool.faqs) {
      lines.push('', `### ${faq.question}`, '', faq.answer);
    }
  }

  lines.push('', `_${tool.medicalDisclaimer}_`);
  return lines.join('\n');
}

function renderNotFoundMarkdown(requestedPath: string): string {
  return [
    `# 404 — Document Not Found on ${siteConfig.name}`,
    '',
    `No canonical editorial document matched \`${requestedPath}\`.`,
    '',
    '## Machine-Readable Discovery Endpoints',
    `- Compact AI Index: ${canonicalUrl('/llms.txt')}`,
    `- Full Specification & Verdict Corpus: ${canonicalUrl('/llms-full.txt')}`,
    `- Agent Usage & Content Negotiation Guide: ${canonicalUrl('/agents.md')}`,
    `- XML Sitemap (${guides.length} guides, ${reviews.length} reviews, ${tools.length} tools, ${comparisons.length} comparisons, ${blogs.length} briefs): ${siteConfig.domain}/sitemap.xml`,
  ].join('\n');
}

export async function GET(request: NextRequest) {
  const fromQuery =
    request.nextUrl.searchParams.get('path') ??
    new URL(request.url).searchParams.get('path');
  const reqPathname = new URL(request.url).pathname;
  const rawPath =
    fromQuery ?? (reqPathname !== '/api/markdown' ? reqPathname : '/');
  const path = normalizePath(rawPath);

  if (path === '/') return markdownResponse(renderHomeMarkdown());
  if (path === '/guides') return markdownResponse(renderGuidesIndexMarkdown());
  if (path === '/reviews') return markdownResponse(renderReviewsIndexMarkdown());
  if (path === '/tools') return markdownResponse(renderToolsIndexMarkdown());
  if (path === '/compare') return markdownResponse(renderCompareIndexMarkdown());
  if (path === '/blog') return markdownResponse(renderBlogIndexMarkdown());
  if (path === '/dispatch') return markdownResponse(renderDispatchIndexMarkdown());
  if (path === '/about') return markdownResponse(renderAboutMarkdown());
  if (path === '/editorial-standards') {
    return markdownResponse(renderEditorialStandardsMarkdown());
  }
  if (path === '/affiliate-disclosure') {
    return markdownResponse(renderAffiliateDisclosureMarkdown());
  }
  if (path === '/media-kit') return markdownResponse(renderMediaKitMarkdown());
  if (path === '/contact') return markdownResponse(renderContactMarkdown());
  if (path === '/privacy') return markdownResponse(renderPrivacyMarkdown());
  if (path === '/terms') return markdownResponse(renderTermsMarkdown());

  const segments = path.slice(1).split('/');
  if (segments.length === 2) {
    const [prefix, slug] = segments;
    if (prefix === 'guides') {
      const guide = getGuideBySlug(slug);
      if (guide) return markdownResponse(renderGuideMarkdown(guide));
    } else if (prefix === 'reviews') {
      const review = getReviewBySlug(slug);
      if (review) return markdownResponse(renderReviewMarkdown(review));
    } else if (prefix === 'tools') {
      const tool = getToolBySlug(slug);
      if (tool) return markdownResponse(renderToolMarkdown(tool));
    } else if (prefix === 'compare') {
      const compare = getComparisonBySlug(slug);
      if (compare) return markdownResponse(renderCompareMarkdown(compare));
    } else if (prefix === 'blog') {
      const blog = getBlogBySlug(slug);
      if (blog) return markdownResponse(renderBlogMarkdown(blog));
    } else if (prefix === 'topics') {
      const md = renderTopicMarkdown(slug);
      if (md) return markdownResponse(md);
    } else if (prefix === 'author') {
      const md = renderAuthorMarkdown(slug);
      if (md) return markdownResponse(md);
    } else if (prefix === 'dispatch') {
      const md = renderDispatchIssueMarkdown(slug);
      if (md) return markdownResponse(md);
    }
  }

  return markdownResponse(renderNotFoundMarkdown(path), 404);
}
