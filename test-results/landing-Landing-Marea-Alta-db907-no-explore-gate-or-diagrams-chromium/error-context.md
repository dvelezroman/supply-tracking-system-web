# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: landing.spec.ts >> Landing Marea Alta >> phase 1 scroll: recipes before story; no explore gate or diagrams
- Location: e2e/landing.spec.ts:41:3

# Error details

```
Error: expect(locator).toBeHidden() failed

Locator:  getByRole('button', { name: /saltar intro|skip intro/i })
Expected: hidden
Received: visible
Timeout:  10000ms

Call log:
  - Expect "toBeHidden" getByRole('button', { name: /saltar intro|skip intro/i }) with timeout 10000ms
  - waiting for getByRole('button', { name: /saltar intro|skip intro/i })
    24 × locator resolved to <button ngh="1" type="button" color="primary" mat-flat-button="" _ngcontent-ng-c1866923543="" mat-ripple-loader-class-name="mat-mdc-button-ripple" class="landing-intro__skip mdc-button mdc-button--unelevated mat-mdc-unelevated-button mat-primary _mat-animation-noopable mat-mdc-button-base ng-star-inserted">…</button>
       - unexpected value "visible"

```

```yaml
- button "Saltar intro"
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | 
  3   | const INTRO_KEY = 'marea-alta-landing-intro-seen';
  4   | 
  5   | async function dismissIntroIfPresent(page: import('@playwright/test').Page): Promise<void> {
  6   |   const skip = page.getByRole('button', { name: /saltar intro|skip intro/i });
  7   |   if (await skip.isVisible({ timeout: 4_000 }).catch(() => false)) {
  8   |     await skip.click();
> 9   |     await expect(skip).toBeHidden({ timeout: 10_000 });
      |                        ^ Error: expect(locator).toBeHidden() failed
  10  |   }
  11  | }
  12  | 
  13  | test.describe('Landing Marea Alta', () => {
  14  |   test.beforeEach(async ({ page }) => {
  15  |     await page.addInitScript((key) => {
  16  |       window.localStorage.setItem(key, '1');
  17  |     }, INTRO_KEY);
  18  |   });
  19  | 
  20  |   test('loads home with brand toolbar and hero', async ({ page }) => {
  21  |     await page.goto('/');
  22  |     await dismissIntroIfPresent(page);
  23  | 
  24  |     await expect(page.locator('.landing__toolbar')).toBeVisible();
  25  |     await expect(page.locator('.landing__logo--wordmark')).toBeVisible();
  26  |     await expect(page.locator('#marea-hero')).toBeVisible();
  27  |     await expect(page.locator('#marea-hero-title')).toBeVisible();
  28  |   });
  29  | 
  30  |   test('phase 2 hero and product showcase', async ({ page }) => {
  31  |     await page.goto('/');
  32  |     await dismissIntroIfPresent(page);
  33  | 
  34  |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/mercados más exigentes|most demanding markets/i);
  35  |     await expect(page.getByText(/Nuestra garantía|Our guarantee/i)).toBeVisible();
  36  |     await expect(page.getByRole('link', { name: /Rastrea origen|Trace origin/i })).toBeVisible();
  37  |     await expect(page.locator('#marea-producto')).toBeVisible();
  38  |     await expect(page.locator('img.marea-product__pack')).toBeVisible();
  39  |   });
  40  | 
  41  |   test('phase 1 scroll: recipes before story; no explore gate or diagrams', async ({ page }) => {
  42  |     await page.goto('/');
  43  |     await dismissIntroIfPresent(page);
  44  | 
  45  |     await expect(page.locator('#explorar')).toHaveCount(0);
  46  |     await expect(page.locator('#diagram-consumer-title')).toHaveCount(0);
  47  |     await expect(page.locator('#diagram-chain-title')).toHaveCount(0);
  48  |     await expect(page.locator('#recetas-marea')).toBeVisible();
  49  | 
  50  |     const heroBox = await page.locator('#marea-hero').boundingBox();
  51  |     const productBox = await page.locator('#marea-producto').boundingBox();
  52  |     const recipesBox = await page.locator('#recetas-marea').boundingBox();
  53  |     const storyBox = await page.locator('#marea-story').boundingBox();
  54  |     expect(heroBox).toBeTruthy();
  55  |     expect(productBox).toBeTruthy();
  56  |     expect(recipesBox).toBeTruthy();
  57  |     expect(storyBox).toBeTruthy();
  58  |     expect(heroBox!.y).toBeLessThan(productBox!.y);
  59  |     expect(productBox!.y).toBeLessThan(recipesBox!.y);
  60  |     expect(recipesBox!.y).toBeLessThan(storyBox!.y);
  61  |   });
  62  | 
  63  |   test('inline hero video opens lightbox', async ({ page }) => {
  64  |     await page.goto('/');
  65  |     await dismissIntroIfPresent(page);
  66  | 
  67  |     const inline = page.locator('.marea-hero__video-inline');
  68  |     await expect(inline).toBeVisible({ timeout: 10_000 });
  69  |     await inline.click();
  70  |     await expect(page.getByRole('button', { name: /cerrar video|close video/i })).toBeVisible();
  71  |     await page.getByRole('button', { name: /cerrar video|close video/i }).click();
  72  |     await expect(page.getByRole('dialog')).toBeHidden();
  73  |     await expect(inline).toBeVisible();
  74  |   });
  75  | 
  76  |   test('phase 3 social proof and final CTA', async ({ page }) => {
  77  |     await page.goto('/');
  78  |     await dismissIntroIfPresent(page);
  79  | 
  80  |     await expect(page.locator('#marea-testimonials')).toBeVisible();
  81  |     await expect(page.locator('#marea-cta')).toBeVisible();
  82  |     await expect(page.getByRole('heading', { name: /Historias en mesa|Stories at the table/i })).toBeVisible();
  83  | 
  84  |     const valuesBox = await page.locator('#marea-values').boundingBox();
  85  |     const testimonialsBox = await page.locator('#marea-testimonials').boundingBox();
  86  |     const ctaBox = await page.locator('#marea-cta').boundingBox();
  87  |     expect(valuesBox!.y).toBeLessThan(testimonialsBox!.y);
  88  |     expect(testimonialsBox!.y).toBeLessThan(ctaBox!.y);
  89  | 
  90  |     await expect(page.getByText(/Solicite información|Request information/i)).toBeVisible();
  91  |     await page.getByRole('link', { name: /Verificar código|Verify lot/i }).click();
  92  |     await expect(page).toHaveURL(/\/trace/);
  93  |   });
  94  | 
  95  |   test('desktop nav links reach public routes', async ({ page }) => {
  96  |     await page.setViewportSize({ width: 1280, height: 800 });
  97  |     await page.goto('/');
  98  |     await dismissIntroIfPresent(page);
  99  | 
  100 |     await page.getByRole('link', { name: /^recetas$/i }).first().click();
  101 |     await expect(page).toHaveURL(/\/recetas/);
  102 | 
  103 |     await page.goto('/');
  104 |     await page.getByRole('link', { name: /^tienda$/i }).first().click();
  105 |     await expect(page).toHaveURL(/\/tienda/);
  106 |   });
  107 | 
  108 |   test('hero uses local brand imagery (no unsplash hero)', async ({ page }) => {
  109 |     await page.goto('/');
```