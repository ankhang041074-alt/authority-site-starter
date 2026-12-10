#!/usr/bin/env node
/**
 * Dynamic Cross-Platform Live HTTP & Markdown Negotiation Smoke Test
 * - Spawns `next start` on an isolated local port (works on Windows, macOS & Linux)
 * - Auto-discovers ALL canonical routes from `/sitemap.xml` plus machine-discovery endpoints
 * - Verifies HTTP 200 on every published route, HTTP 404 on unknown routes,
 *   and `Accept: text/markdown` Edge content negotiation + `Link: </llms.txt>` headers.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.SMOKE_PORT || 3099);
const BASE = `http://127.0.0.1:${PORT}`;

const CORE_ROUTES = [
  '/',
  '/guides',
  '/reviews',
  '/tools',
  '/compare',
  '/blog',
  '/dispatch',
  '/about',
  '/editorial-standards',
  '/media-kit',
  '/contact',
  '/privacy',
  '/terms',
  '/affiliate-disclosure',
  '/sitemap.xml',
  '/feed.xml',
  '/robots.txt',
  '/llms.txt',
  '/llms-full.txt',
  '/agents.md',
  '/search-index.json',
  '/favicon.ico',
  '/favicon-48x48.png',
];

const ROUTES_404 = [
  '/guides/does-not-exist',
  '/reviews/does-not-exist',
  '/tools/does-not-exist',
  '/topics/unknown-pillar',
  '/author/nonexistent-desk',
];

async function waitForServer(maxAttempts = 40) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {
      // keep polling until Next.js boots
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for Next.js server on ${BASE}`);
}

function resolveNextBin() {
  const localNext = path.join(ROOT_DIR, 'node_modules', 'next', 'dist', 'bin', 'next');
  if (!fs.existsSync(localNext)) {
    throw new Error('Next.js binary not found. Run `npm install` and `npm run build` first.');
  }
  return localNext;
}

async function run() {
  const nextBin = resolveNextBin();
  const child = spawn(process.execPath, [nextBin, 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderrBuf = '';
  child.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString();
  });

  try {
    await waitForServer();

    // 1. Dynamically discover all published routes from /sitemap.xml
    const sitemapRes = await fetch(`${BASE}/sitemap.xml`);
    if (sitemapRes.status !== 200) {
      throw new Error(`GET /sitemap.xml returned HTTP ${sitemapRes.status}`);
    }
    const sitemapXml = await sitemapRes.text();
    const discoveredPaths = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => {
      try {
        return new URL(m[1].trim()).pathname || '/';
      } catch {
        return '/';
      }
    });

    const uniqueRoutes200 = Array.from(new Set([...CORE_ROUTES, ...discoveredPaths]));
    let okCount = 0;
    for (const route of uniqueRoutes200) {
      const res = await fetch(`${BASE}${route}`, { redirect: 'manual' });
      if (res.status !== 200) {
        throw new Error(`Expected 200 OK on ${route}, got HTTP ${res.status}`);
      }
      okCount += 1;
    }

    // 2. Verify 404 handling
    for (const route of ROUTES_404) {
      const res = await fetch(`${BASE}${route}`, { redirect: 'manual' });
      if (res.status !== 404) {
        throw new Error(`Expected 404 on ${route}, got HTTP ${res.status}`);
      }
    }

    // 3. Verify AI Agent Markdown Content Negotiation (`Accept: text/markdown`)
    const samplePaths = [
      '/',
      ...discoveredPaths.filter((p) => p.startsWith('/guides/')).slice(0, 1),
      ...discoveredPaths.filter((p) => p.startsWith('/tools/')).slice(0, 1),
    ];
    for (const mdPath of samplePaths) {
      const res = await fetch(`${BASE}${mdPath}`, {
        headers: { Accept: 'text/markdown, text/html;q=0.9' },
      });
      const contentType = res.headers.get('content-type') || '';
      const body = await res.text();
      if (res.status !== 200 || !contentType.includes('text/markdown') || !body.startsWith('# ')) {
        throw new Error(
          `Markdown negotiation failed on ${mdPath}: status=${res.status}, content-type=${contentType}`,
        );
      }
    }

    // 4. Verify Link: </llms.txt>; rel="llms-txt" + RSS autodiscovery on HTML homepage & valid /feed.xml
    const homeRes = await fetch(`${BASE}/`, { headers: { Accept: 'text/html' } });
    const linkHeader = homeRes.headers.get('link') || '';
    const homeHtml = await homeRes.text();
    if (!linkHeader.includes('</llms.txt>; rel="llms-txt"')) {
      throw new Error(`Missing Link: </llms.txt>; rel="llms-txt" header on / (got: ${linkHeader})`);
    }
    if (!homeHtml.includes('type="application/rss+xml"')) {
      throw new Error('Missing <link rel="alternate" type="application/rss+xml"> in homepage <head>');
    }
    const rssRes = await fetch(`${BASE}/feed.xml`);
    const rssXml = await rssRes.text();
    if (rssRes.status !== 200 || !rssXml.includes('<rss version="2.0"')) {
      throw new Error(`Invalid /feed.xml response: status=${rssRes.status}`);
    }

    // 5. Verify 404 Markdown negotiation returns 404 text/markdown
    const nfMd = await fetch(`${BASE}/guides/does-not-exist`, {
      headers: { Accept: 'text/markdown' },
    });
    if (nfMd.status !== 404 || !(nfMd.headers.get('content-type') || '').includes('text/markdown')) {
      throw new Error(`Expected 404 text/markdown on missing route, got ${nfMd.status}`);
    }

    console.log(
      `✓ LIVE HTTP SMOKE PASSED: ${okCount} routes returned 200 OK, ${ROUTES_404.length} returned 404, & Accept: text/markdown negotiation verified.`,
    );
  } finally {
    child.kill('SIGTERM');
    if (stderrBuf.trim()) {
      // Only surface unexpected non-empty server errors if the script fails
    }
  }
}

run().catch((err) => {
  console.error('✕ HTTP SMOKE FAILED:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
