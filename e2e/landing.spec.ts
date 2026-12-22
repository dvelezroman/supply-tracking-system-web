import { expect, test } from '@playwright/test';

const INTRO_KEY = 'marea-alta-landing-intro-seen';

async function dismissIntroIfPresent(page: import('@playwright/test').Page): Promise<void> {
  const skip = page.getByRole('button', { name: /saltar intro|skip intro/i });
  if (await skip.isVisible({ timeout: 4_000 }).catch(() => false)) {
    await skip.click();
  }
  await expect(page.locator('#marea-hero')).toBeVisible({ timeout: 15_000 });
}

test.describe('Landing Marea Alta', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, '1');
    }, INTRO_KEY);
  });

  test('loads home with brand toolbar and hero', async ({ page }) => {
    await page.goto('/');
    await dismissIntroIfPresent(page);

    await expect(page.locator('.landing__toolbar')).toBeVisible();
    await expect(page.locator('.landing__logo--wordmark')).toBeVisible();
    await expect(page.locator('#marea-hero')).toBeVisible();
    await expect(page.locator('#marea-hero-title')).toBeVisible();
  });

  test('phase 2 hero and product showcase', async ({ page }) => {
    await page.goto('/');
    await dismissIntroIfPresent(page);

    await expect(page.getByRole('heading', { level: 1 })).toContainText(/mercados más exigentes|most demanding markets/i);
    await expect(page.getByText(/Nuestra garantía|Our guarantee/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /Rastrea origen|Trace origin/i })).toBeVisible();
    await expect(page.locator('#marea-producto')).toBeVisible();
    await expect(page.locator('img.marea-product__pack')).toBeVisible();
  });

  test('phase 1 scroll: recipes before story; no explore gate or diagrams', async ({ page }) => {
    await page.goto('/');
    await dismissIntroIfPresent(page);

    await expect(page.locator('#explorar')).toHaveCount(0);
    await expect(page.locator('#diagram-consumer-title')).toHaveCount(0);
    await expect(page.locator('#diagram-chain-title')).toHaveCount(0);
    await expect(page.locator('#recetas-marea')).toBeVisible();

    const heroBox = await page.locator('#marea-hero').boundingBox();
    const productBox = await page.locator('#marea-producto').boundingBox();
    const recipesBox = await page.locator('#recetas-marea').boundingBox();
    const storyBox = await page.locator('#marea-story').boundingBox();
    expect(heroBox).toBeTruthy();
    expect(productBox).toBeTruthy();
    expect(recipesBox).toBeTruthy();
    expect(storyBox).toBeTruthy();
    expect(heroBox!.y).toBeLessThan(productBox!.y);
    expect(productBox!.y).toBeLessThan(recipesBox!.y);
    expect(recipesBox!.y).toBeLessThan(storyBox!.y);
  });

  test('inline hero video opens lightbox', async ({ page }) => {
    await page.goto('/');
    await dismissIntroIfPresent(page);

    const inline = page.locator('.marea-hero__video-inline');
    await expect(inline).toBeVisible({ timeout: 10_000 });
    await inline.click();
    await expect(page.getByRole('button', { name: /cerrar video|close video/i })).toBeVisible();
    await page.getByRole('button', { name: /cerrar video|close video/i }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(inline).toBeVisible();
  });

  test('phase 3 social proof and final CTA', async ({ page }) => {
    await page.goto('/');
    await dismissIntroIfPresent(page);

    await expect(page.locator('#marea-testimonials')).toBeVisible();
    await expect(page.locator('#marea-cta')).toBeVisible();
    await expect(page.getByRole('heading', { name: /Historias en mesa|Stories at the table/i })).toBeVisible();

    const valuesBox = await page.locator('#marea-values').boundingBox();
    const testimonialsBox = await page.locator('#marea-testimonials').boundingBox();
    const ctaBox = await page.locator('#marea-cta').boundingBox();
    expect(valuesBox!.y).toBeLessThan(testimonialsBox!.y);
    expect(testimonialsBox!.y).toBeLessThan(ctaBox!.y);

    await expect(page.getByText(/Solicite información|Request information/i)).toBeVisible();
    await page.getByRole('link', { name: /Verificar código|Verify lot/i }).click();
    await expect(page).toHaveURL(/\/trace/);
  });

  test('desktop nav links reach public routes', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await dismissIntroIfPresent(page);

    await page.getByRole('link', { name: /^recetas$/i }).first().click();
    await expect(page).toHaveURL(/\/recetas/);

    await page.goto('/');
    await page.getByRole('link', { name: /^tienda$/i }).first().click();
    await expect(page).toHaveURL(/\/tienda/);
  });

  test('hero uses local brand imagery (no unsplash hero)', async ({ page }) => {
    await page.goto('/');
    await dismissIntroIfPresent(page);

    const heroImg = page.locator('.marea-hero__photo img, img.marea-hero__photo').first();
    await expect(heroImg).toBeAttached();
    await expect(heroImg).not.toHaveAttribute('src', '');
    const src = await heroImg.getAttribute('src');
    expect(src).toBeTruthy();
    expect(src).toMatch(/hero-camaron-rosado|assets\/images\/brand/);
    expect(src).not.toMatch(/unsplash/i);
  });

  test('phase 5 footer: brand seal, wordmark, compact social (no standalone social section)', async ({
    page,
  }) => {
    await page.goto('/');
    await dismissIntroIfPresent(page);

    await expect(page.locator('.landing-social')).toHaveCount(0);
    const footer = page.locator('#landing-footer');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.locator('.landing__footer-sello')).toBeVisible();
    await expect(footer.locator('.landing__footer-wordmark')).toBeVisible();
    await expect(footer.getByRole('link', { name: /instagram/i })).toBeVisible();
    await expect(footer.getByRole('link', { name: /facebook/i })).toBeVisible();
    await expect(footer.getByRole('link', { name: /tiktok/i })).toBeVisible();
  });

  test('full-screen intro on first visit when flag cleared', async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.removeItem(key);
    }, INTRO_KEY);
    await page.goto('/');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /saltar intro|skip intro/i }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator('#marea-hero')).toBeVisible();
    await expect(page.locator('.marea-hero__video-inline')).toBeVisible();
  });
});