// Smoke tests for the 818 PC Builds site. Run with: npx playwright test
const { test, expect } = require('@playwright/test');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'public', 'index.html');

test.describe('818 PC Builds site', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('loads with the right title and headline', async ({ page }) => {
    await expect(page).toHaveTitle('818 PC Builds');
    await expect(page.locator('h1')).toContainText('built right');
  });

  test('shows the core prices', async ({ page }) => {
    const prices = page.locator('#prices');
    for (const price of ['$100', '$150', '$35', '$90', '$45', '$50', '$60', '$40']) {
      await expect(prices).toContainText(price);
    }
  });

  test('quote form asks for a service before anything else', async ({ page }) => {
    await page.locator('#quote-form button[type=submit]').click();
    await expect(page.locator('#err')).toHaveText('Pick at least one service.');
  });

  test('quote form asks for name, then contact', async ({ page }) => {
    await page.locator('label.chip', { hasText: 'Cleaning' }).click();
    await page.locator('#quote-form button[type=submit]').click();
    await expect(page.locator('#err')).toHaveText('Add your name.');
    await page.fill('#name', 'Test Customer');
    await page.locator('#quote-form button[type=submit]').click();
    await expect(page.locator('#err')).toContainText('phone number or email');
  });

  test('budget field only appears for builds', async ({ page }) => {
    await expect(page.locator('#budget-wrap')).toBeHidden();
    await page.locator('label.chip', { hasText: 'Upgrade' }).click();
    await expect(page.locator('#budget-wrap')).toBeHidden();
    await page.locator('label.chip', { hasText: 'Build + parts for me' }).click();
    await expect(page.locator('#budget-wrap')).toBeVisible();
  });

  test('service card buttons pre-select the service', async ({ page }) => {
    await page.locator('a[data-pick="s-upgrade"]').click();
    await expect(page.locator('#s-upgrade')).toBeChecked();
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('no sideways scrolling and the sticky quote button shows', async ({ page }) => {
    await page.goto(PAGE);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.locator('.mcta .btn')).toBeVisible();
  });
});
