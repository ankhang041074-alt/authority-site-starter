import {
  authors,
  blogs,
  comparisons,
  guides,
  reviews,
  siteConfig,
  validateContentGraph,
} from '../src/data';
import {
  computeUnitEconomicsLeaderboard,
  shouldShowUnitEconomicsLeaderboard,
} from '../src/data/affiliate-links.helper';

const result = validateContentGraph();

console.log('============================================================');
console.log(`AUTHORITY SITE DATA LAYER AUDIT — ${siteConfig.name}`);
console.log('============================================================');
console.log(`Pillars:     ${siteConfig.pillars.length}`);
console.log(`Authors:     ${authors.length}`);
console.log(`Guides:      ${guides.length}`);
console.log(`Reviews:     ${reviews.length}`);
console.log(`Comparisons: ${comparisons.length}`);
console.log(`Blogs:       ${blogs.length}`);
console.log('------------------------------------------------------------');

for (const g of guides) {
  const showLeaderboard = shouldShowUnitEconomicsLeaderboard(g);
  const leaderboard = computeUnitEconomicsLeaderboard(g);
  console.log(
    `[GUIDE] /guides/${g.slug} | type=${g.guideType} | products=${g.products.length} | leaderboard=${
      !showLeaderboard
        ? 'AUTO-HIDDEN (durable hardware)'
        : g.leaderboardMode === 'lineup-matrix'
          ? `FORMAT MATRIX (#1: $${leaderboard[0]?.costPerServing.toFixed(2)} one-time)`
          : `ENABLED (cheapest: $${leaderboard[0]?.costPerServing.toFixed(2)})`
    }`,
  );
}

for (const r of reviews) {
  console.log(
    `[REVIEW] /reviews/${r.slug} | sku=${r.product.sku ?? '—'} | score=${r.product.overallScore?.toFixed(1) ?? '—'}/10 | titleLen=${r.seoTitle.length} | descLen=${r.seoDescription.length}`,
  );
}

console.log('------------------------------------------------------------');
if (!result.valid) {
  console.error('VALIDATION FAILED:');
  for (const err of result.errors) {
    console.error(`  ✕ ${err}`);
  }
  process.exit(1);
}

console.log('✓ ALL CLUSTER LINKS, AUTHORS, PRODUCTS, REVIEWS & UNIT ECONOMICS VALIDATED.');
