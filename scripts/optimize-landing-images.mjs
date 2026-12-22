#!/usr/bin/env node
/**
 * Generates .webp siblings for landing/brand rasters (run via npm run landing:images).
 * Requires `cwebp` on PATH (brew install webp).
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

if (!hasCwebp()) {
  console.warn('[landing:images] cwebp not found — skip WebP generation (brew install webp)');
  process.exit(0);
}

let wrote = 0;
for (const dir of scanDirs) {
  for (const file of findRasterFiles(dir)) {
    const webp = file.replace(/\.(jpe?g|png)$/i, '.webp');
    const srcMtime = fs.statSync(file).mtimeMs;
    if (fs.existsSync(webp) && fs.statSync(webp).mtimeMs >= srcMtime) {
      continue;
    }
    execFileSync('cwebp', ['-q', String(QUALITY), file, '-o', webp], { stdio: 'inherit' });
    wrote += 1;
  }
}

console.log(`[landing:images] done (${wrote} webp file(s) created or updated)`);