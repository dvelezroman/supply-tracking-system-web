import { expect, test } from '@playwright/test';

const INTRO_KEY = 'marea-alta-landing-intro-seen';

test.beforeEach(async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, '1');
  }, INTRO_KEY);
});

async function readyLanding(page: import('@playwright/test').Page): Promise<void> {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, '1');
  }, INTRO_KEY);
  await page.goto('/');
  const skip = page.getByRole('button', { name: /saltar intro|skip intro/i });
  if (await skip.isVisible({ timeout: 4_000 }).catch(() => false)) {
    await skip.click();
  }
  await expect(page.locator('#marea-hero')).toBeVisible({ timeout: 15_000 });
}

test.describe('Fase 4 — launch QA', () => {
  test('skip link targets main landmark', async ({ page }) => {
    await readyLanding(page);
    const skip = page.locator('a.landing__skip');
    await expect(skip).toHaveAttribute('href', '#landing-main');
    await skip.focus();
    await skip.click();
    await expect(page.locator('#landing-main')).toBeFocused();
  });

  test('SEO head: description, canonical, JSON-LD', async ({ page }) => {
    await readyLanding(page);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /camarón|shrimp/i,
    );
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toMatch(/marea-alta\.ec\/?$|localhost:4200\/?$/);
    await expect(page.locator('script#marea-seo-json-ld')).toHaveCount(1, { timeout: 10_000 });
    const jsonLd = await page.locator('script#marea-seo-json-ld').textContent();
    expect(jsonLd).toMatch(/Organization|WebSite|Product/i);
  });

  test('robots.txt and sitemap.xml are served', async ({ request, baseURL }) => {
    const origin = baseURL ?? 'http://127.0.0.1:4200';
    const robots = await request.get(`${origin}/robots.txt`);
    expect(robots.ok()).toBeTruthy();
    const robotsBody = await robots.text();
    expect(robotsBody).toMatch(/Sitemap:\s*https:\/\/www\.marea-alta\.ec\/sitemap\.xml/i);

    const sitemap = await request.get(`${origin}/sitemap.xml`);
    expect(sitemap.ok()).toBeTruthy();
    const sitemapBody = await sitemap.text();
    expect(sitemapBody).toMatch(/<loc>https:\/\/www\.marea-alta\.ec\/<\/loc>/);
  });

  test('landing images expose alt text', async ({ page }) => {
    await readyLanding(page);
    const imgs = page.locator('.landing__marea img[alt]:not([alt=""])');
    const count = await imgs.count();
    expect(count).toBeGreaterThan(5);
  });

  test('closing CTA links to shop and recipes', async ({ page }) => {
    await readyLanding(page);
    await page.locator('#marea-cta').scrollIntoViewIfNeeded();
    await expect(page.getByRole('link', { name: /tienda|shop/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /recetas|recipes/i }).first()).toBeVisible();
  });

  test('hero trace link reaches lookup', async ({ page }) => {
    await readyLanding(page);
    await page.locator('#marea-hero').scrollIntoViewIfNeeded();
    await page.getByRole('link', { name: /rastrea origen|trace origin/i }).click();
    await expect(page).toHaveURL(/\/trace/);
  });

  test.describe('mobile viewport (390px)', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('hero and dock-visible routes load', async ({ page }) => {
      await readyLanding(page);
      await expect(page.locator('#marea-hero-title')).toBeVisible();
      await expect(page.locator('.landing__toolbar')).toBeVisible();
    });
  });
});