#!/usr/bin/env node
/**
 * Production Image Optimizer & Dimension Manifest Generator
 * - Converts PNG/JPG/JPEG/WebP assets inside public/images/** into optimized .webp (< 150KB target)
 * - Rasterizes public/og-editorial.svg into a social-ready 1200x630 public/og-editorial.png
 * - Writes src/data/image-dimensions.ts so every <img> renders explicit width/height (CLS = 0)
 *
 * Usage:
 *   node scripts/optimize-images.mjs
 *   node scripts/optimize-images.mjs --keep-originals
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');
const MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'data', 'image-dimensions.ts');

const MAX_BYTES = 148 * 1024; // Strict < 150KB ceiling
const MIN_WIDTH = 1200; // Google Discover / large-preview & Twitter summary_large_image floor
const keepOriginals = process.argv.includes('--keep-originals');

async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

async function sampleBackdropPalette(buffer) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const clampX = (x) => Math.max(0, Math.min(info.width - 1, Math.round(x)));
  const clampY = (y) => Math.max(0, Math.min(info.height - 1, Math.round(y)));
  const readRgb = (x, y) => {
    const idx = (clampY(y) * info.width + clampX(x)) * 4;
    const alpha = data[idx + 3] / 255;
    // Composite any transparency over pure studio white (#FFFFFF)
    return [
      Math.round(data[idx] * alpha + 255 * (1 - alpha)),
      Math.round(data[idx + 1] * alpha + 255 * (1 - alpha)),
      Math.round(data[idx + 2] * alpha + 255 * (1 - alpha)),
    ];
  };
  const avgRgb = (pts) =>
    [0, 1, 2].map((c) =>
      Math.round(pts.reduce((sum, p) => sum + p[c], 0) / pts.length),
    );
  const toHex = (rgb) =>
    '#' +
    rgb
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();

  const padX = Math.min(6, Math.floor(info.width * 0.01));
  const padY = Math.min(6, Math.floor(info.height * 0.01));
  const corners = [
    readRgb(padX, padY),
    readRgb(info.width - 1 - padX, padY),
    readRgb(padX, info.height - 1 - padY),
    readRgb(info.width - 1 - padX, info.height - 1 - padY),
  ];
  const topSamples = [0.05, 0.25, 0.5, 0.75, 0.95].map((t) =>
    readRgb(info.width * t, padY),
  );
  const bottomSamples = [0.05, 0.25, 0.5, 0.75, 0.95].map((t) =>
    readRgb(info.width * t, info.height - 1 - padY),
  );

  const cornerAvg = avgRgb(corners);
  const maxCornerSpread = Math.max(
    ...corners.map((p) =>
      Math.max(
        Math.abs(p[0] - cornerAvg[0]),
        Math.abs(p[1] - cornerAvg[1]),
        Math.abs(p[2] - cornerAvg[2]),
      ),
    ),
  );

  return {
    bgHex: toHex(cornerAvg),
    topHex: toHex(avgRgb(topSamples)),
    bottomHex: toHex(avgRgb(bottomSamples)),
    solidBackdrop: maxCornerSpread <= 12,
  };
}

async function encodeWebpUnderCeiling(inputBuffer, isHero) {
  const targetWidth = isHero ? 1400 : MIN_WIDTH;
  const inputMeta = await sharp(inputBuffer).metadata();
  const srcWidth = inputMeta.width ?? targetWidth;
  // Cap wide sources at targetWidth; lift narrow product images (< 1200px) cleanly to MIN_WIDTH
  const desiredWidth = srcWidth < MIN_WIDTH ? MIN_WIDTH : Math.min(srcWidth, targetWidth);
  const qualities = [84, 80, 76, 70, 64, 58, 52];

  for (const quality of qualities) {
    let pipeline = sharp(inputBuffer).rotate();
    if (inputMeta.hasAlpha) {
      pipeline = pipeline.flatten({ background: '#FFFFFF' });
    }
    const outBuffer = await pipeline
      .resize({
        width: desiredWidth,
        withoutEnlargement: false,
        kernel: sharp.kernel.lanczos3,
      })
      .webp({ quality, effort: 6 })
      .toBuffer();

    if (outBuffer.byteLength <= MAX_BYTES || quality === qualities[qualities.length - 1]) {
      const meta = await sharp(outBuffer).metadata();
      return {
        buffer: outBuffer,
        width: meta.width ?? desiredWidth,
        height: meta.height ?? Math.round(desiredWidth * 0.75),
        quality,
      };
    }
  }

  throw new Error('Unreachable WebP encoding branch');
}

async function main() {
  const dimensionsMap = {};

  // 1. Render public/og-editorial.svg -> public/og-editorial.png (1200x630)
  const ogSvgPath = path.join(PUBLIC_DIR, 'og-editorial.svg');
  const ogPngPath = path.join(PUBLIC_DIR, 'og-editorial.png');
  const svgBuffer = await fs.readFile(ogSvgPath);
  const ogPngBuffer = await sharp(svgBuffer)
    .resize(1200, 630, { fit: 'cover' })
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  await fs.writeFile(ogPngPath, ogPngBuffer);
      dimensionsMap['/og-editorial.png'] = {
    width: 1200,
    height: 630,
    bgHex: '#F7F6F2',
    topHex: '#F7F6F2',
    bottomHex: '#F7F6F2',
    solidBackdrop: true,
  };
  console.log(
    `[OG] /og-editorial.png -> 1200x630 (${(ogPngBuffer.byteLength / 1024).toFixed(1)} KB)`,
  );

  // 1b. Render public/icon.svg -> Google SERP favicons (48x48, 192x192), Apple Touch Icon (180x180) & Square Organization Logo (512x512)
  const iconSvgPath = path.join(PUBLIC_DIR, 'icon.svg');
  const iconSvgBuffer = await fs.readFile(iconSvgPath);
  const iconTargets = [
    { rel: '/favicon-48x48.png', size: 48, preserveExisting: true },
    { rel: '/apple-touch-icon.png', size: 180 },
    { rel: '/icon-192.png', size: 192 },
    { rel: '/logo-512.png', size: 512 },
  ];
  for (const target of iconTargets) {
    const outPath = path.join(PUBLIC_DIR, target.rel.slice(1));
    if (target.preserveExisting) {
      try {
        const existingStat = await fs.stat(outPath);
        if (existingStat.size > 0) {
          console.log(
            `[ICON] ${target.rel} -> preserved existing ${target.size}x${target.size} (${(existingStat.size / 1024).toFixed(1)} KB)`,
          );
          continue;
        }
      } catch {
        // File missing: fall through to generate from icon.svg
      }
    }
    const buf = await sharp(iconSvgBuffer)
      .resize(target.size, target.size, { fit: 'cover' })
      .png({ compressionLevel: 9 })
      .toBuffer();
    await fs.writeFile(outPath, buf);
    console.log(
      `[ICON] ${target.rel} -> ${target.size}x${target.size} (${(buf.byteLength / 1024).toFixed(1)} KB)`,
    );
  }
  dimensionsMap['/logo-512.png'] = {
    width: 512,
    height: 512,
    bgHex: '#14171A',
    topHex: '#14171A',
    bottomHex: '#14171A',
    solidBackdrop: true,
  };

  // 2. Optimize all raster assets under public/images/** into .webp (< 150KB)
  const allFiles = (await walkFiles(IMAGES_DIR)).sort();
  for (const filePath of allFiles) {
    const ext = path.extname(filePath).toLowerCase();
    if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) continue;

    const parsed = path.parse(filePath);
    const targetWebpPath = path.join(parsed.dir, `${parsed.name}.webp`);

    // If both foo.png/jpg and foo.webp exist, process the source raster and skip duplicate pass
    if (ext === '.webp') {
      const siblingOriginals = ['.png', '.jpg', '.jpeg'].map((e) =>
        path.join(parsed.dir, `${parsed.name}${e}`),
      );
      const hasSibling = allFiles.some((f) => siblingOriginals.includes(f));
      if (hasSibling) continue;
    }

    const inputBuffer = await fs.readFile(filePath);
    const origBytes = inputBuffer.byteLength;
    const isHero = parsed.name.includes('hero');

    let finalWidth = 0;
    let finalHeight = 0;
    let finalBytes = origBytes;

    let finalBuffer = inputBuffer;
    const origMeta = await sharp(inputBuffer).metadata();
    const origWidth = origMeta.width ?? 0;
    if (ext === '.webp' && origBytes <= MAX_BYTES && origWidth >= MIN_WIDTH) {
      finalWidth = origMeta.width ?? MIN_WIDTH;
      finalHeight = origMeta.height ?? 900;
    } else {
      const encoded = await encodeWebpUnderCeiling(inputBuffer, isHero);
      await fs.writeFile(targetWebpPath, encoded.buffer);
      finalBuffer = encoded.buffer;
      finalWidth = encoded.width;
      finalHeight = encoded.height;
      finalBytes = encoded.buffer.byteLength;

      if (ext !== '.webp' && !keepOriginals) {
        await fs.unlink(filePath);
      }
    }

    const palette = await sampleBackdropPalette(finalBuffer);
    const relWebPath = '/' + path.relative(PUBLIC_DIR, targetWebpPath).split(path.sep).join('/');
    dimensionsMap[relWebPath] = {
      width: finalWidth,
      height: finalHeight,
      ...palette,
    };

    const savedPct =
      origBytes > 0 ? Math.max(0, Math.round((1 - finalBytes / origBytes) * 100)) : 0;
    console.log(
      `[IMG] ${relWebPath.padEnd(48)} ${String(finalWidth).padStart(4)}x${String(finalHeight).padEnd(4)} | ${(origBytes / 1024).toFixed(1).padStart(7)} KB -> ${(finalBytes / 1024).toFixed(1).padStart(6)} KB (-${savedPct}%)`,
    );
  }

  // 3. Emit TypeScript manifest for zero-CLS width/height lookup
  const sortedKeys = Object.keys(dimensionsMap).sort();
  const lines = [
    '/**',
    ' * Auto-generated by `scripts/optimize-images.mjs` — DO NOT EDIT MANUALLY.',
    ' * Provides exact intrinsic pixel dimensions & studio backdrop colors for every local asset.',
    ' */',
    'export interface ImageAssetMeta {',
    '  width: number;',
    '  height: number;',
    '  bgHex: string;',
    '  topHex: string;',
    '  bottomHex: string;',
    '  solidBackdrop: boolean;',
    '}',
    '',
    'export const IMAGE_DIMENSIONS: Record<string, ImageAssetMeta> = {',
    ...sortedKeys.map((k) => {
      const d = dimensionsMap[k];
      return `  '${k}': { width: ${d.width}, height: ${d.height}, bgHex: '${d.bgHex}', topHex: '${d.topHex}', bottomHex: '${d.bottomHex}', solidBackdrop: ${d.solidBackdrop} },`;
    }),
    '};',
    '',
  ];
  await fs.writeFile(MANIFEST_PATH, lines.join('\n'), 'utf8');
  console.log(`\n✓ Wrote ${sortedKeys.length} intrinsic dimension entries to src/data/image-dimensions.ts`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
