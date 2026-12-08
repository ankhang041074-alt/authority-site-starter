import { authors, blogs, comparisons, guides, reviews, siteConfig, tools } from '@/data';
import { calculateProductUnitCost } from '@/data/affiliate-links.helper';
import { getToolReferenceFormula } from '@/data/tools';
import { canonicalUrl, isNoindexDeploy } from '@/data/site.config';
import { formatProductDisplayName } from '@/lib/product-name';

export const dynamic = 'force-static';

function cell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

export async function GET() {
  const lines: string[] = [
    `# ${siteConfig.name} — Full Specification & Verdict Corpus`,
    `> ${siteConfig.mastheadOriginLine}. ${siteConfig.heroSubcopy}`,
    '',
    `- Compact Index: ${canonicalUrl('/llms.txt')}`,
    `- Agent Negotiation Guide: ${canonicalUrl('/agents.md')}`,
    `- Sitemap: ${siteConfig.domain}/sitemap.xml`,
    `- Editorial Standards: ${canonicalUrl('/editorial-standards')}`,
    '',
    '## Institutional Audit Desks',
    ...authors.map(
      (a) => `- **${a.name}** (${canonicalUrl(`/author/${a.slug}`)}): ${a.credentials}`,
    ),
    '',
    '---',
    '',
    '## Flagship Buying Guides — Compact Specification Tables & Verdicts',
  ];

  for (const guide of guides) {
    lines.push(
      '',
      `### ${guide.title}`,
      `- URL: ${canonicalUrl(`/guides/${guide.slug}`)} | Pillar: ${guide.pillar} | Vertical: ${guide.vertical} | Updated: ${guide.updatedAt}`,
      `- Answer Capsule (${guide.editorsPickSpotlight.kicker}): ${guide.editorsPickSpotlight.headline} — ${guide.editorsPickSpotlight.rationale} (${guide.editorsPickSpotlight.decisiveMetric})`,
    );

    if (guide.compatibilityGate && guide.compatibilityGate.rules.length > 0) {
      lines.push(
        `- Compatibility Gate: ${guide.compatibilityGate.rules
          .map((r) => `[${r.status.toUpperCase()}] ${r.title}: ${r.detail}`)
          .join(' | ')}`,
      );
    }

    lines.push(
      '',
      '| Rank | Brand & Model | Award | Score | Price | Unit / Key Metric | Verdict |',
      '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    );
    for (const p of guide.products) {
      const unit = calculateProductUnitCost(p).formattedUnitCost ?? '—';
      const skuTag = p.sku ? ` [SKU: ${p.sku}]` : '';
      lines.push(
        `| #${p.rank} | ${cell(`${formatProductDisplayName(p.brand, p.name)}${skuTag}`)} | ${cell(p.bestForBadge)} | ${typeof p.overallScore === 'number' ? `${p.overallScore.toFixed(1)}/10` : '—'} | ${cell(p.priceDisplay ?? `$${p.price.toFixed(2)}`)} | ${cell(unit)} | ${cell(`${p.verdictType} ${p.verdictDetail}`)} |`,
      );
    }

    if (guide.studyFinding) {
      lines.push(
        `- Primary Evidence: ${guide.studyFinding.pmid} — ${guide.studyFinding.studyTitle} (${guide.studyFinding.journal}, ${guide.studyFinding.year}) | ${guide.studyFinding.pubmedUrl}`,
      );
    }
  }

  lines.push(
    '',
    '---',
    '',
    `## Standalone Single-Product Reviews (${canonicalUrl('/reviews')}) — Verdicts & Scorecards`,
  );

  for (const r of reviews) {
    const p = r.product;
    const unit = calculateProductUnitCost(p).formattedUnitCost ?? '—';
    const skuTag = p.sku ? ` | SKU: ${p.sku}` : '';
    const mpnTag = p.mpn ? ` | MPN: ${p.mpn}` : '';
    const scoreTag =
      typeof p.overallScore === 'number' ? `${p.overallScore.toFixed(1)}/10` : 'Audited';
    lines.push(
      '',
      `### ${r.title}`,
      `- URL: ${canonicalUrl(`/reviews/${r.slug}`)} | Pillar: ${r.pillar} | Vertical: ${r.vertical} | Updated: ${r.updatedAt}`,
      `- Product: ${formatProductDisplayName(p.brand, p.name)}${skuTag}${mpnTag} | Score: ${scoreTag} | Price: ${p.priceDisplay ?? `$${p.price.toFixed(2)}`} | Unit / Key Metric: ${unit}`,
      `- Executive Verdict (${r.executiveVerdict.kicker}): ${r.executiveVerdict.headline} — ${r.executiveVerdict.rationale} (${r.executiveVerdict.decisiveMetric})`,
    );
    if (p.couponVerified && p.couponCode) {
      lines.push(`- Verified Reader Code: ${p.couponCode}`);
    }
    if (r.compatibilityGate && r.compatibilityGate.rules.length > 0) {
      lines.push(
        `- Compatibility Gate: ${r.compatibilityGate.rules
          .map((rule) => `[${rule.status.toUpperCase()}] ${rule.title}: ${rule.detail}`)
          .join(' | ')}`,
      );
    }
    if (r.studyFinding) {
      lines.push(
        `- Primary Evidence: ${r.studyFinding.pmid} — ${r.studyFinding.studyTitle} (${r.studyFinding.journal}, ${r.studyFinding.year}) | ${r.studyFinding.pubmedUrl}`,
      );
    }
  }

  lines.push('', '---', '', '## Head-to-Head Product Comparisons — Spec Matrices & Verdicts');

  for (const c of comparisons) {
    const verdict = c.quickVerdictSummary ?? c.finalVerdict.paragraphs[0] ?? c.sapo;
    lines.push(
      '',
      `### ${c.title}`,
      `- URL: ${canonicalUrl(`/compare/${c.slug}`)} | Pillar: ${c.pillar} | Updated: ${c.updatedAt}`,
      `- Contender A: ${formatProductDisplayName(c.contenderA.brand, c.contenderA.name)} (${c.contenderA.priceDisplay} · ${c.contenderA.labScore} · ${c.contenderA.unitMetric})`,
      `- Contender B: ${formatProductDisplayName(c.contenderB.brand, c.contenderB.name)} (${c.contenderB.priceDisplay} · ${c.contenderB.labScore} · ${c.contenderB.unitMetric})`,
      `- Verdict: ${verdict}`,
      '',
      `| Criterion | ${cell(c.contenderA.name)} | ${cell(c.contenderB.name)} | Edge |`,
      '| :--- | :--- | :--- | :--- |',
      ...c.headToHeadRows.map(
        (r) =>
          `| ${cell(r.criterion)} | ${cell(r.contenderAValue)} | ${cell(r.contenderBValue)} | ${r.winner === 'A' ? cell(c.contenderA.name) : r.winner === 'B' ? cell(c.contenderB.name) : 'Tie'} |`,
      ),
    );
  }

  lines.push('', '---', '', '## Mechanism & Engineering Explainers');
  for (const b of blogs) {
    lines.push(
      `- **${b.title}** (${canonicalUrl(`/blog/${b.slug}`)}, updated ${b.updatedAt}): ${b.sapo}${b.studyFinding ? ` | Citation: ${b.studyFinding.pmid} (${b.studyFinding.pubmedUrl})` : ''}`,
    );
  }

  lines.push(
    '',
    '---',
    '',
    `## Interactive Buyer Calculators & Fitment Checkers (${canonicalUrl('/tools')})`,
  );
  for (const t of tools) {
    const refFormula = getToolReferenceFormula(t.toolKind);
    lines.push(
      '',
      `### ${t.title}`,
      `- URL: ${canonicalUrl(`/tools/${t.slug}`)} | Pillar: ${t.pillar} | Vertical: ${t.vertical} | Updated: ${t.updatedAt}`,
      `- Summary: ${t.sapo}`,
      `- Reference Formula: ${refFormula.formula}`,
      `- Verified Baseline: ${refFormula.baseline}`,
      `- Verified Matched SKUs: ${t.productOptions.map((o) => `${o.brand} ${o.name} (${o.priceDisplay}${o.couponVerified && o.couponCode ? ` · Code ${o.couponCode}` : ''})`).join(' | ')}`,
    );
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      ...(isNoindexDeploy ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
    },
  });
}
