#!/usr/bin/env node
/**
 * Fetches SEO manifest + sitemap from the API before production build.
 * Env: SEO_SYNC_API_BASE (default http://localhost:3000/api/v0)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const apiBase = (
  process.env.SEO_SYNC_API_BASE || 'http://localhost:3000/api/v0'
).replace(/\/$/, '');

const fallbackManifest = {
  siteUrl: process.env.PUBLIC_SITE_URL || 'https://www.marea-alta.ec',
  generatedAt: new Date().toISOString(),
  recipeSlugs: [],
  productSlugs: [],
};

const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.marea-alta.ec/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.marea-alta.ec/tienda</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.marea-alta.ec/recetas</loc>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>https://www.marea-alta.ec/trace</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
`;

async function fetchText(url) {
  const res = await fetch(url, { headers: { Accept: '*/*' } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.text();
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

async function main() {
  let manifest = fallbackManifest;
  let sitemapXml = fallbackSitemap;
  let fromApi = false;

  try {
    const [m, xml] = await Promise.all([
      fetchJson(`${apiBase}/public/seo/manifest`),
      fetchText(`${apiBase}/public/seo/sitemap.xml`),
    ]);
    manifest = m;
    sitemapXml = xml;
    fromApi = true;
  } catch (err) {
    console.warn(
      `[sync-seo-artifacts] API unreachable (${apiBase}): ${err.message}. Using static fallback.`,
    );
  }

  const assetsDir = path.join(webRoot, 'src/assets/seo');
  fs.mkdirSync(assetsDir, { recursive: true });

  const prerenderManifest = {
    siteUrl: manifest.siteUrl || fallbackManifest.siteUrl,
    generatedAt: manifest.generatedAt || new Date().toISOString(),
    recipeSlugs: (manifest.recipeSlugs || []).map((r) =>
      typeof r === 'string' ? r : r.slug,
    ),
    productSlugs: (manifest.productSlugs || []).map((p) =>
      typeof p === 'string' ? p : p.slug,
    ),
  };

  fs.writeFileSync(
    path.join(assetsDir, 'prerender-manifest.json'),
    `${JSON.stringify(prerenderManifest, null, 2)}\n`,
  );
  fs.writeFileSync(path.join(webRoot, 'src/sitemap.xml'), sitemapXml.trim() + '\n');

  const prerenderLines = [
    '/',
    '/tienda',
    '/recetas',
    '/trace',
    ...prerenderManifest.recipeSlugs.map((slug) => `/recetas/${slug}`),
    ...prerenderManifest.productSlugs.map((slug) => `/tienda/${slug}`),
  ];
  fs.writeFileSync(
    path.join(webRoot, 'prerender-routes.txt'),
    `${prerenderLines.join('\n')}\n`,
  );

  console.log(
    `[sync-seo-artifacts] ${fromApi ? 'Synced from API' : 'Wrote fallback'} — ` +
      `${prerenderManifest.recipeSlugs.length} recipes, ` +
      `${prerenderManifest.productSlugs.length} products`,
  );
}

main().catch((err) => {
  console.error('[sync-seo-artifacts] Fatal:', err);
  process.exit(1);
});