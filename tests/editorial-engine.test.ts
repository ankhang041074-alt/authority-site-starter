import { describe, expect, it } from 'vitest';
import type { NextRequest } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { GET as getMarkdownRoute } from '@/app/api/markdown/route';
import {
  authors,
  blogs,
  buildSearchIndex,
  comparisons,
  getAllUnifiedCards,
  guides,
  reviews,
  siteConfig,
  tools,
  validateContentGraph,
} from '@/data';
import {
  AFFILIATE_REFERRER_POLICY,
  AFFILIATE_REL,
  buildMerchantAffiliateUrl,
  calculateProductUnitCost,
} from '@/data/affiliate-links.helper';
import { getToolReferenceFormula } from '@/data/tools';
import {
  enrichAffiliateHref,
  extractAttributionFromSearch,
  isPaidAdSearchOrSession,
} from '@/lib/attribution';
import {
  buildGuideJsonLd,
  buildOrganizationJsonLd,
  buildReviewJsonLd,
  buildToolJsonLd,
  safeJsonLdStringify,
} from '@/lib/schema';
import type { GuideProductItem } from '@/types/editorial';

const PROJECT_ROOT = path.resolve(__dirname, '..');
const NEXT_APP_DIR = path.join(PROJECT_ROOT, '.next', 'server', 'app');

function findBuiltHtmlFile(relativeRouteSegments: string[]): string {
  const candidates = [
    path.join(NEXT_APP_DIR, ...relativeRouteSegments) + '.html',
    path.join(NEXT_APP_DIR, '(magazine)', ...relativeRouteSegments) + '.html',
    path.join(NEXT_APP_DIR, '(article)', ...relativeRouteSegments) + '.html',
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      return fs.readFileSync(file, 'utf8');
    }
  }
  throw new Error(
    `Built HTML not found for route [${relativeRouteSegments.join('/')}]. Run \`npm run build\` before \`npm test\`.`,
  );
}

function hasBakedPillarboxBackdrop(
  rgb: Buffer,
  width: number,
  height: number,
): boolean {
  const px = (x: number, y: number) => {
    const idx = (y * width + x) * 3;
    return [rgb[idx], rgb[idx + 1], rgb[idx + 2]];
  };
  const isNearWhite = ([r, g, b]: number[]) => r >= 248 && g >= 248 && b >= 248;
  const edgeCols = [2, 12, width - 13, width - 3];
  const sampleYs = [
    Math.floor(height * 0.2),
    Math.floor(height * 0.5),
    Math.floor(height * 0.8),
  ];
  const edgesPureWhite = edgeCols.every((x) =>
    sampleYs.every((y) => isNearWhite(px(x, y))),
  );
  if (!edgesPureWhite) return false;

  const innerXs = [
    Math.floor(width * 0.25),
    Math.floor(width * 0.5),
    Math.floor(width * 0.75),
  ];
  const topNonWhite = innerXs.every((x) => !isNearWhite(px(x, 6)));
  const botNonWhite = innerXs.every((x) => !isNearWhite(px(x, height - 7)));
  return topNonWhite && botNonWhite;
}

describe('1. Content Graph, Exact Weighted Scores & Unit Economics', () => {
  it('validates the entire 6-tier content graph with zero broken links, fake coupons, or SEO budget errors', () => {
    const audit = validateContentGraph();
    expect(audit.errors).toEqual([]);
    expect(audit.valid).toBe(true);
    expect(siteConfig.pillars).toHaveLength(4);
    expect(authors).toHaveLength(4);
    expect(guides.length).toBeGreaterThanOrEqual(1);
    expect(comparisons.length).toBeGreaterThanOrEqual(1);
    expect(blogs.length).toBeGreaterThanOrEqual(1);
    expect(reviews.length).toBeGreaterThanOrEqual(1);
    expect(tools.length).toBeGreaterThanOrEqual(1);

    for (const desk of authors) {
      expect(desk.entityType).toBe('Organization');
      expect(desk.name).not.toMatch(/\b(MD|PhD|FAAD)\b/);
    }
  });

  it('enforces exact weighted-score precision (0.000 rounding drift) across all guides and reviews', () => {
    for (const g of guides) {
      for (const p of g.products) {
        if (typeof p.overallScore === 'number' && p.scoreBreakdown && p.scoreBreakdown.length > 0) {
          const totalWeight = p.scoreBreakdown.reduce((acc, item) => acc + (item.weight ?? 0), 0);
          expect(totalWeight, `Weights must sum to 100 on ${g.slug} -> ${p.id}`).toBe(100);
          const exactWeightedAvg =
            p.scoreBreakdown.reduce((acc, item) => acc + item.score * (item.weight ?? 0), 0) /
            totalWeight;
          expect(
            Math.abs(Number(exactWeightedAvg.toFixed(1)) - p.overallScore),
            `Weighted score drift on ${g.slug} -> ${p.id}: exact=${exactWeightedAvg}, overallScore=${p.overallScore}`,
          ).toBeLessThan(0.001);
        }
      }
    }

    for (const r of reviews) {
      const p = r.product;
      if (typeof p.overallScore === 'number' && p.scoreBreakdown && p.scoreBreakdown.length > 0) {
        const totalWeight = p.scoreBreakdown.reduce((acc, item) => acc + (item.weight ?? 0), 0);
        expect(totalWeight, `Weights must sum to 100 on review ${r.slug}`).toBe(100);
        const exactWeightedAvg =
          p.scoreBreakdown.reduce((acc, item) => acc + item.score * (item.weight ?? 0), 0) /
          totalWeight;
        expect(
          Math.abs(Number(exactWeightedAvg.toFixed(1)) - p.overallScore),
          `Weighted score drift on review ${r.slug}`,
        ).toBeLessThan(0.001);
      }
    }
  });

  it('computes unit economics cleanly and indexes all editorial tiers', () => {
    const sample: GuideProductItem = {
      id: 'unit-test-sku',
      rank: 1,
      bestForBadge: 'BEST TEST',
      brand: 'TestBrand',
      name: 'Sample Formula',
      subtitle: 'Test',
      price: 36,
      servingsPerContainer: 24,
      servingUnitLabel: 'serving',
      servingsPerDay: 2,
      specs: [{ label: 'Weight', value: '16 oz' }],
      pros: ['Clean'],
      cons: ['Cold storage'],
      whyWeLikeIt: 'Solid',
      verdictType: 'Save.',
      verdictDetail: 'Fair unit math',
      ctas: [{ label: 'Check Price at TestBrand', url: 'https://example.com/products/sample' }],
    };
    const unit = calculateProductUnitCost(sample);
    expect(unit.costPerServing).toBe(1.5);
    expect(unit.monthlyCost).toBe(90);
    expect(unit.formattedUnitCost).toBe('$1.50 / serving');

    const unified = getAllUnifiedCards();
    expect(unified.length).toBe(guides.length + reviews.length + comparisons.length + blogs.length);
    expect(buildSearchIndex().length).toBeGreaterThanOrEqual(unified.length + tools.length);
  });
});

describe('2. Affiliate Attribution Guardrails & FTC Compliance', () => {
  it('enforces sponsored noopener, clean unpartnered URLs, and safe paid-ad click-id extraction', () => {
    expect(AFFILIATE_REL).toBe('sponsored noopener');
    expect(AFFILIATE_REFERRER_POLICY).toBe('strict-origin-when-cross-origin');

    const payload = extractAttributionFromSearch('?utm_source=google&gclid=TEST_CLICK_123');
    expect(payload?.clickId).toBe('TEST_CLICK_123');
    expect(isPaidAdSearchOrSession('?gclid=TEST_1')).toBe(true);
    expect(isPaidAdSearchOrSession('?sub_id=MANUAL_1')).toBe(false);
    expect(extractAttributionFromSearch('?gclid=<script>alert(1)</script>')).toBeNull();

    // Unpartnered URL stays 100% clean with zero placeholder ?ref= or gclid leakage
    const unpartnered = 'https://unpartnered-store.example/products/item-1';
    expect(buildMerchantAffiliateUrl(unpartnered)).toBe(unpartnered);
    expect(enrichAffiliateHref(`${unpartnered}?gclid=STRIP_ME`, payload)).toBe(unpartnered);
  });
});

describe('3. Structured JSON-LD, GEO/AEO Endpoints, Media & Built HTML Integrity', () => {
  it('emits valid Organization, Guide, Review (zero Offer/InStock), and Tool WebApplication JSON-LD', () => {
    const orgJson = safeJsonLdStringify(buildOrganizationJsonLd());
    expect(orgJson).toContain('"@type":"Organization"');
    expect(orgJson).toContain('"@type":"WebSite"');

    for (const g of guides) {
      const serialized = safeJsonLdStringify(buildGuideJsonLd(g));
      expect(serialized).toContain('"@type":"Article"');
      expect(serialized).not.toContain('"@type":"Offer"');
    }

    for (const r of reviews) {
      const serialized = safeJsonLdStringify(buildReviewJsonLd(r));
      expect(serialized).toContain('"@type":"Product"');
      expect(serialized).toContain('"@type":"Review"');
      expect(serialized).not.toContain('"@type":"Offer"');
      expect(serialized).not.toContain('InStock');
    }

    for (const t of tools) {
      const jsonLd = buildToolJsonLd(t);
      const serialized = safeJsonLdStringify(jsonLd);
      expect(serialized).toContain('"@type":"WebApplication"');
      expect(serialized).toContain('"isAccessibleForFree":true');
      expect(serialized).not.toContain('"@type":"Offer"');
      const graph = jsonLd['@graph'] as Array<Record<string, unknown>>;
      const ids = graph.map((n) => n['@id']).filter(Boolean);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('verifies built /llms.txt, /llms-full.txt, /agents.md, /sitemap.xml, FTC placement & /api/markdown formula parity', async () => {
    const sitemapXml = fs.readFileSync(path.join(NEXT_APP_DIR, 'sitemap.xml.body'), 'utf8');
    const llmsText = fs.readFileSync(path.join(NEXT_APP_DIR, 'llms.txt.body'), 'utf8');
    const llmsFullText = fs.readFileSync(path.join(NEXT_APP_DIR, 'llms-full.txt.body'), 'utf8');
    const agentsMd = fs.readFileSync(path.join(NEXT_APP_DIR, 'agents.md.body'), 'utf8');

    expect(llmsText).toContain('/tools');
    expect(llmsText).toContain('/dispatch/');
    expect(agentsMd).toContain('Accept: text/markdown');

    for (const t of tools) {
      const refFormula = getToolReferenceFormula(t.toolKind);
      expect(sitemapXml).toContain(`/tools/${t.slug}`);
      expect(llmsText).toContain(`/tools/${t.slug}`);
      expect(llmsFullText).toContain(refFormula.formula);
      expect(llmsFullText).toContain(refFormula.baseline);

      // FTC disclosure must appear strictly before first rel="sponsored" link in built HTML
      const html = findBuiltHtmlFile(['tools', t.slug]);
      expect(html).toContain('data-testid="interactive-tool-widget"');
      const ftcPos = html.indexOf('editorial-standards');
      const sponsoredPos = html.indexOf('rel="sponsored');
      expect(ftcPos).toBeGreaterThan(-1);
      expect(sponsoredPos).toBeGreaterThan(ftcPos);

      // /api/markdown tool parity
      const mdUrl = new URL(
        `https://localhost/api/markdown?path=${encodeURIComponent(`/tools/${t.slug}`)}`,
      );
      const mdRes = await getMarkdownRoute({
        url: mdUrl.toString(),
        nextUrl: mdUrl,
      } as unknown as NextRequest);
      expect(mdRes.status).toBe(200);
      const mdText = await mdRes.text();
      expect(mdText).toContain('## Reference Formula & Verified Baseline');
      expect(mdText).toContain(refFormula.baseline);
    }

    // Homepage markdown parity
    const homeMdUrl = new URL('https://localhost/api/markdown?path=%2F');
    const homeMdRes = await getMarkdownRoute({
      url: homeMdUrl.toString(),
      nextUrl: homeMdUrl,
    } as unknown as NextRequest);
    expect(homeMdRes.status).toBe(200);
    expect(await homeMdRes.text()).toContain(`${tools.length} Interactive Buyer Calculators`);

    // Machine discovery output matches active siteConfig brand & origin
    expect(llmsText).toContain(siteConfig.name);
    expect(llmsText).toContain(siteConfig.origin);
  });

  it('locks every product studio image to 4:3 (1200x900) with zero baked-in white pillarbox bars', async () => {
    const productImagePaths = new Set<string>();
    for (const g of guides) {
      for (const p of g.products) {
        if (p.imageUrl) productImagePaths.add(p.imageUrl);
      }
    }
    for (const relUrl of productImagePaths) {
      const absPath = path.join(PROJECT_ROOT, 'public', relUrl.replace(/^\//, ''));
      expect(fs.existsSync(absPath), `Missing image file ${absPath}`).toBe(true);
      const { data, info } = await sharp(absPath)
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      expect(info.width, `${relUrl} must be >= 1200px wide`).toBeGreaterThanOrEqual(1200);
      expect(
        Math.abs(info.width / info.height - 4 / 3),
        `${relUrl} must be 4:3 aspect ratio`,
      ).toBeLessThan(0.05);
      expect(
        hasBakedPillarboxBackdrop(data, info.width, info.height),
        `${relUrl} has baked-in #FFFFFF pillarbox bars`,
      ).toBe(false);
    }
  });
});
