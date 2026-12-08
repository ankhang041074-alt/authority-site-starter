import fs from 'node:fs';
import path from 'node:path';
import {
  buildAllActiveDistributionPacks,
  buildPartnerDistributionPack,
  renderDistributionPackMarkdown,
  renderPinterestBulkCsv,
  type PartnerDistributionPack,
} from '@/lib/distribution-pack';

interface CliOptions {
  partners: string[];
  allActive: boolean;
  outDir: string;
  verifyFiles: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    partners: [],
    allActive: false,
    outDir: path.resolve(process.cwd(), 'distribution-packs'),
    verifyFiles: true,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--all-active' || arg === '--all') {
      opts.allActive = true;
    } else if (arg === '--partner' || arg === '--partners') {
      const next = argv[i + 1] ?? '';
      i += 1;
      for (const token of next.split(',')) {
        const trimmed = token.trim();
        if (trimmed) opts.partners.push(trimmed);
      }
    } else if (arg === '--out' || arg === '--out-dir') {
      const next = argv[i + 1];
      if (next) {
        opts.outDir = path.resolve(process.cwd(), next);
        i += 1;
      }
    } else if (arg === '--no-verify-files') {
      opts.verifyFiles = false;
    }
  }

  if (opts.partners.length === 0 && !opts.allActive) {
    opts.allActive = true;
  }

  return opts;
}

function renderIndexMarkdown(packs: PartnerDistributionPack[]): string {
  const rows = packs.map((p) => {
    const coupon = p.verifiedCouponCode ? `\`${p.verifiedCouponCode}\`` : '—';
    return `| **${p.displayBrandName}** | \`${p.currency}\` | ${coupon} | ${p.pins.length} Pins | [Markdown](./${p.partnerKey}-pin-pack.md) · [Bulk CSV](./${p.partnerKey}-pinterest-bulk.csv) · [JSON](./${p.partnerKey}-pin-pack.json) |`;
  });

  return [
    '# Off-Page Pinterest & Social Distribution Packs',
    '',
    '> Auto-generated from `src/data/` + `PARTNER_LEDGER` via `npm run gen:social-pack`.',
    '> Every Pin routes to your canonical editorial pages (never raw `?ref=` links) with verified `.webp` imagery and cart-tested coupon rules.',
    '',
    `- **Combined Pinterest Business Bulk Upload CSV**: [\`all-active-pinterest-bulk.csv\`](./all-active-pinterest-bulk.csv) (${packs.reduce((sum, p) => sum + p.pins.length, 0)} total unique-visual Pins)`,
    '',
    '| Partner | Currency | Verified Code | Assets | Export Files |',
    '| :--- | :--- | :--- | :--- | :--- |',
    ...rows,
    '',
  ].join('\n');
}

function main(): void {
  const opts = parseArgs(process.argv.slice(2));
  const packs: PartnerDistributionPack[] = [];

  if (opts.allActive) {
    packs.push(...buildAllActiveDistributionPacks());
  } else {
    for (const id of opts.partners) {
      const pack = buildPartnerDistributionPack(id);
      if (!pack) {
        console.error(
          `[ERROR] Active partner cluster not found for "${id}". Check src/data/partners.registry.ts.`,
        );
        process.exit(1);
      }
      packs.push(pack);
    }
  }

  if (packs.length === 0) {
    console.error('[ERROR] No active partner distribution packs generated.');
    process.exit(1);
  }

  if (opts.verifyFiles) {
    const missing: string[] = [];
    for (const pack of packs) {
      for (const pin of pack.pins) {
        const absPath = path.resolve(process.cwd(), pin.localImagePath);
        if (!fs.existsSync(absPath)) {
          missing.push(`${pack.partnerKey}:${pin.pinId} -> ${pin.localImagePath}`);
        }
      }
    }
    if (missing.length > 0) {
      console.error('[ERROR] Missing local .webp assets referenced in distribution packs:');
      for (const item of missing) console.error(`  - ${item}`);
      process.exit(1);
    }
  }

  fs.mkdirSync(opts.outDir, { recursive: true });

  for (const pack of packs) {
    const mdPath = path.join(opts.outDir, `${pack.partnerKey}-pin-pack.md`);
    const csvPath = path.join(opts.outDir, `${pack.partnerKey}-pinterest-bulk.csv`);
    const jsonPath = path.join(opts.outDir, `${pack.partnerKey}-pin-pack.json`);

    fs.writeFileSync(mdPath, renderDistributionPackMarkdown(pack), 'utf8');
    fs.writeFileSync(csvPath, renderPinterestBulkCsv([pack]), 'utf8');
    fs.writeFileSync(jsonPath, `${JSON.stringify(pack, null, 2)}\n`, 'utf8');

    console.log(
      `✓ ${pack.displayBrandName} (${pack.currency}) -> ${pack.pins.length} unique Pins + ${pack.socialSnippets.length} social snippets (${pack.partnerKey}-pin-pack.md / .csv / .json)`,
    );
  }

  if (opts.allActive) {
    const combinedCsvPath = path.join(opts.outDir, 'all-active-pinterest-bulk.csv');
    const indexMdPath = path.join(opts.outDir, 'INDEX.md');
    fs.writeFileSync(combinedCsvPath, renderPinterestBulkCsv(packs), 'utf8');
    fs.writeFileSync(indexMdPath, renderIndexMarkdown(packs), 'utf8');
    console.log(
      `✓ Wrote combined Pinterest Bulk CSV (${packs.reduce((n, p) => n + p.pins.length, 0)} rows) & INDEX.md in ${path.relative(process.cwd(), opts.outDir)}/`,
    );
  }
}

main();
