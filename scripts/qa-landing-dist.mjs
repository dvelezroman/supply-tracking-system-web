#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const distRoot = path.join(root, 'dist', 'supply-tracking-web', 'browser');
const port = Number(process.env.QA_STATIC_PORT ?? 4173);
const host = '127.0.0.1';

if (!fs.existsSync(path.join(distRoot, 'index.html'))) {
  console.error('[qa:landing:dist] Missing build. Run: npm run build');
  process.exit(1);
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const rel = decoded === '/' ? '/index.html' : decoded;
  const abs = path.normalize(path.join(distRoot, rel));
  if (!abs.startsWith(distRoot)) return null;
  return abs;
}

const server = http.createServer((req, res) => {
  let filePath = safePath(req.url ?? '/');
  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distRoot, 'index.html');
  }
  const ext = path.extname(filePath);
  res.setHeader('Content-Type', mime[ext] ?? 'application/octet-stream');
  res.end(fs.readFileSync(filePath));
});

await new Promise((resolve, reject) => {
  server.on('error', reject);
  server.listen(port, host, resolve);
});

const base = `http://${host}:${port}`;
console.log(`[qa:landing:dist] Static ${base} ← ${distRoot}`);

const child = spawn(
  'npx',
  ['playwright', 'test', 'e2e/landing.spec.ts', 'e2e/landing-launch.spec.ts'],
  {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, PLAYWRIGHT_BASE_URL: base },
    shell: process.platform === 'win32',
  },
);

child.on('exit', (code) => {
  server.close();
  process.exit(code ?? 1);
});