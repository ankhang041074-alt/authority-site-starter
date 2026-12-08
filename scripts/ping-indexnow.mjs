#!/usr/bin/env node
/**
 * Cross-platform IndexNow pinger (Bing, Yandex, ChatGPT Search, Perplexity).
 * Automatically resolves SITE_ORIGIN and the 32-hex verification key from:
 * 1. Environment variables (`SITE_ORIGIN`, `INDEXNOW_KEY`)
 * 2. Fallback to `src/data/site.config.ts` and `public/<32-hex>.txt`
 *
 * Usage:
 *   SITE_ORIGIN=https://yourdomain.com npm run ping:indexnow
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SITE_CONFIG_PATH = path.join(ROOT_DIR, 'src', 'data', 'site.config.ts');

function detectOriginFromConfig() {
  if (!fs.existsSync(SITE_CONFIG_PATH)) return '';
  const raw = fs.readFileSync(SITE_CONFIG_PATH, 'utf8');
  const match = raw.match(/process\.env\.NEXT_PUBLIC_SITE_URL\s*\|\|\s*\n?\s*'([^']+)'/);
  return match ? match[1].trim() : '';
}

function detectIndexNowKey() {
  if (process.env.INDEXNOW_KEY && /^[a-f0-9]{32}$/i.test(process.env.INDEXNOW_KEY.trim())) {
    return process.env.INDEXNOW_KEY.trim();
  }
  if (fs.existsSync(PUBLIC_DIR)) {
    const found = fs.readdirSync(PUBLIC_DIR).find((f) => /^[a-f0-9]{32}\.txt$/i.test(f));
    if (found) return found.replace(/\.txt$/i, '');
  }
  return '';
}

const SITE_ORIGIN = (
  process.env.SITE_ORIGIN ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  detectOriginFromConfig()
).replace(/\/+$/, '');

const INDEXNOW_KEY = detectIndexNowKey();
const ENDPOINTS = [
  'https://api.indexnow.org/indexnow',
  'https://www.bing.com/indexnow',
];

async function main() {
  if (!SITE_ORIGIN || SITE_ORIGIN.includes('example.com')) {
    throw new Error(
      'Set your real production domain first via SITE_ORIGIN=https://yourdomain.com (or update src/data/site.config.ts).',
    );
  }
  if (!INDEXNOW_KEY) {
    throw new Error(
      'No 32-char IndexNow key found. Run `npm run init:indexnow`, deploy to production, then re-run `npm run ping:indexnow`.',
    );
  }

  const keyLocation = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;
  const keyRes = await fetch(keyLocation);
  const keyBody = (await keyRes.text()).trim();
  if (keyRes.status !== 200 || keyBody !== INDEXNOW_KEY) {
    throw new Error(
      `IndexNow key verification failed at ${keyLocation}: HTTP ${keyRes.status} (body=${JSON.stringify(keyBody)})`,
    );
  }
  console.log(`✓ Verified live IndexNow key file: ${keyLocation} (HTTP 200)`);

  const sitemapRes = await fetch(`${SITE_ORIGIN}/sitemap.xml`);
  if (sitemapRes.status !== 200) {
    throw new Error(`Failed to fetch ${SITE_ORIGIN}/sitemap.xml: HTTP ${sitemapRes.status}`);
  }
  const sitemapXml = await sitemapRes.text();
  const urlList = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) =>
    m[1].trim(),
  );
  if (urlList.length < 5) {
    throw new Error(`Expected >= 5 URLs in sitemap.xml, found ${urlList.length}`);
  }
  console.log(`✓ Parsed ${urlList.length} canonical URLs from ${SITE_ORIGIN}/sitemap.xml`);

  const payload = {
    host: new URL(SITE_ORIGIN).host,
    key: INDEXNOW_KEY,
    keyLocation,
    urlList,
  };

  let primaryAccepted = false;
  for (const endpoint of ENDPOINTS) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    const text = (await res.text()).trim();
    const ok = res.status === 200 || res.status === 202;
    console.log(
      `${ok ? '✓' : '✕'} POST ${endpoint} -> HTTP ${res.status}${text ? ` (${text.slice(0, 120)})` : ''}`,
    );
    if (endpoint.includes('api.indexnow.org') && ok) {
      primaryAccepted = true;
    }
  }

  if (!primaryAccepted) {
    throw new Error('Primary IndexNow endpoint (api.indexnow.org) did not return 200 or 202');
  }
  console.log(`✓ IndexNow submission complete (${urlList.length} URLs accepted).`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
