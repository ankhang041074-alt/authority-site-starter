#!/usr/bin/env node
/**
 * Generate a unique 32-character hex IndexNow verification key for your domain:
 * - Removes any stale 32-hex IndexNow `.txt` key files in `public/`
 * - Creates `public/<new-key>.txt` containing `<new-key>`
 * - Updates `siteConfig.indexNowKey` fallback in `src/data/site.config.ts`
 *
 * Usage:
 *   npm run init:indexnow
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SITE_CONFIG_PATH = path.join(ROOT_DIR, 'src', 'data', 'site.config.ts');

const HEX32_TXT_RE = /^[a-f0-9]{32}\.txt$/i;

function main() {
  const newKey = crypto.randomBytes(16).toString('hex');

  for (const entry of fs.readdirSync(PUBLIC_DIR)) {
    if (HEX32_TXT_RE.test(entry)) {
      fs.unlinkSync(path.join(PUBLIC_DIR, entry));
    }
  }

  const keyFile = path.join(PUBLIC_DIR, `${newKey}.txt`);
  fs.writeFileSync(keyFile, `${newKey}\n`, 'utf8');

  if (fs.existsSync(SITE_CONFIG_PATH)) {
    const raw = fs.readFileSync(SITE_CONFIG_PATH, 'utf8');
    const updated = raw.replace(
      /indexNowKey:\s*process\.env\.INDEXNOW_KEY\s*\|\|\s*'[^']*'/,
      `indexNowKey: process.env.INDEXNOW_KEY || '${newKey}'`,
    );
    if (updated !== raw) {
      fs.writeFileSync(SITE_CONFIG_PATH, updated, 'utf8');
    }
  }

  console.log(`✓ Generated unique IndexNow key: ${newKey}`);
  console.log(`✓ Created verification file: public/${newKey}.txt`);
  console.log('Next: Deploy to production, then run `SITE_ORIGIN=https://<your-domain> npm run ping:indexnow`.');
}

main();
