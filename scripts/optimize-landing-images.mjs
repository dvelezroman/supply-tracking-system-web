#!/usr/bin/env node
/**
 * Generates .webp siblings for landing/brand rasters (run via npm run landing:images).
 * Prefers `cwebp` on PATH; falls back to devDependency `sharp` (Ubuntu VPS / CI without apt).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcRoot = path.join(root, 'src', 'assets', 'images');
const scanDirs = [
  path.join(srcRoot, 'landing'),
  path.join(srcRoot, 'brand', 'fondos'),
  path.join(srcRoot, 'brand', 'sellos'),
  path.join(srcRoot, 'brand'),
];

const QUALITY = 82;

const INSTALL_HINT =
  '[landing:images] Install encoder: macOS `brew install webp`, Ubuntu `sudo apt install -y webp`, or `npm ci` in web/ (uses sharp fallback).';

function findRasterFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isFile() && /\.(jpe?g|png)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function hasCwebp() {
  try {
    execFileSync('cwebp', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

let sharpModule = undefined;

async function loadSharp() {
  if (sharpModule !== undefined) {
    return sharpModule;
  }
  try {
    const mod = await import('sharp');
    sharpModule = mod.default;
    return sharpModule;
  } catch {
    sharpModule = null;
    return null;
  }
}

let encoderMode = null;

async function encodeWebp(input, output) {
  if (encoderMode === 'cwebp') {
    execFileSync('cwebp', ['-q', String(QUALITY), input, '-o', output], { stdio: 'inherit' });
    return;
  }
  if (encoderMode === 'sharp') {
    const sharp = await loadSharp();
    await sharp(input).webp({ quality: QUALITY }).toFile(output);
    return;
  }
  throw new Error('no_encoder');
}

async function main() {
  if (hasCwebp()) {
    encoderMode = 'cwebp';
  } else {
    const sharp = await loadSharp();
    if (!sharp) {
      console.warn(`[landing:images] cwebp not found and sharp unavailable — skip WebP generation.\n${INSTALL_HINT}`);
      process.exit(0);
    }
    encoderMode = 'sharp';
    console.log('[landing:images] cwebp not found — using sharp (devDependency)');
  }

  let wrote = 0;
  for (const dir of scanDirs) {
    for (const file of findRasterFiles(dir)) {
      const webp = file.replace(/\.(jpe?g|png)$/i, '.webp');
      const srcMtime = fs.statSync(file).mtimeMs;
      if (fs.existsSync(webp) && fs.statSync(webp).mtimeMs >= srcMtime) {
        continue;
      }
      await encodeWebp(file, webp);
      wrote += 1;
    }
  }

  console.log(`[landing:images] done (${wrote} webp file(s) created or updated)`);
}

main().catch((err) => {
  if (err?.message === 'no_encoder') {
    console.warn(`${INSTALL_HINT}`);
    process.exit(0);
  }
  console.error(err);
  process.exit(1);
});