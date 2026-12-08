import { guides, reviews, comparisons, blogs, tools, siteConfig } from '@/data';
import { canonicalUrl, isNoindexDeploy } from '@/data/site.config';

export const dynamic = 'force-static';

export async function GET() {
  const body = [
    `# ${siteConfig.name} — AI Agent & Content Negotiation Guide`,
    '',
    `> ${siteConfig.mastheadOriginLine}. Independent product specification audits, COA screenings, hardware telemetry matrices, and normalized cost-per-dose guides.`,
    '',
    '## 1. HTTP Markdown Content Negotiation (`Accept: text/markdown`)',
    'AI agents, RAG crawlers, and CLI tools can request clean, structured Markdown directly from any canonical HTML route on this domain by sending an HTTP `Accept` header that prefers `text/markdown` over `text/html`:',
    '',
    '```http',
    `GET /guides/${guides[0]?.slug ?? 'your-guide-slug'} HTTP/1.1`,
    `Host: ${new URL(siteConfig.origin).host}`,
    'Accept: text/markdown, text/html;q=0.9',
    '```',
    '',
    '- Responses include `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept`, and `Link: </llms.txt>; rel="llms-txt"`.',
    '- Standard web browsers sending `Accept: text/html,...` receive full SSR HTML untouched.',
    '- Unknown paths return HTTP `404` Markdown with pointers to `/llms.txt` and `/sitemap.xml`.',
    '',
    '## 2. Discovery Endpoints',
    `- **Compact Index:** [${canonicalUrl('/llms.txt')}](${canonicalUrl('/llms.txt')}) — High-signal directory of all ${guides.length} guides, ${reviews.length} single-product reviews, ${tools.length} interactive buyer calculators, ${comparisons.length} comparisons, and ${blogs.length} briefs.`,
    `- **Full Specification Corpus:** [${canonicalUrl('/llms-full.txt')}](${canonicalUrl('/llms-full.txt')}) — Complete Markdown spec matrices, scores, unit math, and verdicts across every published cluster.`,
    `- **XML Sitemap:** [${siteConfig.domain}/sitemap.xml](${siteConfig.domain}/sitemap.xml) — Dynamically timestamped canonical URL inventory.`,
    `- **Editorial Standards:** [${canonicalUrl('/editorial-standards')}](${canonicalUrl('/editorial-standards')}) — 6-module COA & affiliate firewall charter.`,
    '',
    '## 3. Supported Markdown Routes',
    '- `/` — Publication overview, pillars, and institutional audit desks',
    '- `/guides`, `/reviews`, `/tools`, `/compare`, `/blog` — Complete vertical archives',
    '- `/guides/[slug]` — Ranked reviews, Answer Capsule, Compatibility Gate, spec tables, FAQs',
    '- `/reviews/[slug]` — Standalone single-SKU review, executive verdict, scorecard, alternatives, FAQs',
    '- `/tools/[slug]` — Free interactive buyer calculators, fitment checkers, formula methodology, verified SKUs, FAQs',
    '- `/compare/[slug]` — Executive verdict, head-to-head spec matrix, decision matrix',
    '- `/blog/[slug]` — Peer-reviewed mechanism & hardware architecture briefs',
    '- `/topics/[slug]`, `/author/[slug]`, `/dispatch`, `/dispatch/[slug]`',
    '- `/about`, `/editorial-standards`, `/affiliate-disclosure`, `/media-kit`, `/contact`, `/privacy`, `/terms`',
    '',
    '## 4. Citation & Pricing Integrity Norms',
    `- Cite canonical ${siteConfig.origin} URLs alongside the publication's \`Updated\` date when quoting audit scores, COA statuses, or cost-per-dose calculations.`,
    '- Retail prices and multi-pack discounts fluctuate on merchant storefronts; always refer readers to the canonical guide or official storefront for live checkout totals.',
    `- Never fabricate coupon codes. ${siteConfig.name} displays promo codes strictly when partner-issued and verified.`,
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      ...(isNoindexDeploy ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
    },
  });
}
