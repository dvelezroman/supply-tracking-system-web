#!/usr/bin/env node
/**
 * Lighthouse smoke for public landing (needs Google Chrome).
 * Usage:
 *   npm run start -- --host 127.0.0.1 --port 4200   # another terminal
 *   npm run qa:lighthouse
 * Env:
 *   QA_URL (default http://127.0.0.1:4200)
 *   QA_LIGHTHOUSE_MIN_SEO / _A11Y / _PERF / _BP (default 90,90,80,90)
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.env.QA_URL ?? 'http://127.0.0.1:4200';
const mins = {
  seo: Number(process.env.QA_LIGHTHOUSE_MIN_SEO ?? 90),
  accessibility: Number(process.env.QA_LIGHTHOUSE_MIN_A11Y ?? 90),
  performance: Number(process.env.QA_LIGHTHOUSE_MIN_PERF ?? 80),
  'best-practices': Number(process.env.QA_LIGHTHOUSE_MIN_BP ?? 90),
};

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, '.lighthouse');
fs.mkdirSync(outDir, { recursive: true });
const reportPath = path.join(outDir, 'landing-report.json');

let serveChild = null;
const distBrowser = path.join(root, 'dist', 'supply-tracking-web', 'browser');

function startStaticServer() {
  if (!fs.existsSync(path.join(distBrowser, 'index.html'))) {
    console.error('[qa:lighthouse] Build missing. Run: npm run build');
    process.exit(1);
  }
  const args = ['--yes', 'serve', '-s', distBrowser, '-l', '4173', '--no-clipboard'];
  serveChild = spawn('npx', args, { stdio: 'inherit', shell: process.platform === 'win32' });
  return 'http://127.0.0.1:4173/';
}

async function waitForUrl(target, attempts = 40) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(target, { redirect: 'follow' });
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`[qa:lighthouse] ${target} not reachable`);
}

function runLighthouse(target) {
  execFileSync(
    'npx',
    [
      '--yes',
      'lighthouse',
      target,
      '--only-categories=performance,accessibility,seo,best-practices',
      '--output=json',
      `--output-path=${reportPath}`,
      '--quiet',
      '--chrome-flags=--headless=new',
    ],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  );
}

function shutdown() {
  if (serveChild && !serveChild.killed) {
    serveChild.kill('SIGTERM');
  }
}

process.on('SIGINT', () => {
  shutdown();
  process.exit(130);
});

let target = url;
if (process.env.QA_SERVE_DIST === '1') {
  target = startStaticServer();
  process.on('exit', shutdown);
}

try {
  await waitForUrl(target.replace(/\/$/, '') + '/');
  console.log(`[qa:lighthouse] Auditing ${target}`);
  runLighthouse(target);
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const categories = report.categories ?? {};
  let failed = false;
  for (const [id, min] of Object.entries(mins)) {
    const score = Math.round((categories[id]?.score ?? 0) * 100);
    const ok = score >= min;
    console.log(`  ${id}: ${score} (min ${min}) ${ok ? 'OK' : 'FAIL'}`);
    if (!ok) failed = true;
  }
  console.log(`[qa:lighthouse] report → ${reportPath}`);
  if (failed) process.exit(1);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
} finally {
  shutdown();
}