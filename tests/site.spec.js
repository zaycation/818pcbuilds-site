// Smoke tests for the 818 PC Builds site. Run with: npx playwright test
const { test, expect } = require('@playwright/test');
const path = require('path');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'public', 'index.html');

test.describe('818 PC Builds site', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto(PAGE);
    await page.clock.fastForward(5000);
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

  test('a valid request is sent to Formspree and confirmed', async ({ page }) => {
    let sent = null;
    await page.route('https://formspree.io/**', async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await page.locator('label.chip', { hasText: 'Build + parts for me' }).click();
    await page.selectOption('#budget', '$1,200–$1,800');
    await page.fill('#name', 'Test Customer');
    await page.fill('#contact', '(818) 555-0100');
    await page.locator('#quote-form button[type=submit]').click();
    await expect(page.locator('#done-title')).toHaveText('Request sent');
    expect(sent.services).toBe('Build + parts sourcing');
    expect(sent.budget).toBe('$1,200–$1,800');
    expect(sent.name).toBe('Test Customer');
  });

  test('a failed send shows a retry message', async ({ page }) => {
    await page.route('https://formspree.io/**', (route) => route.fulfill({ status: 500, body: '' }));
    await page.locator('label.chip', { hasText: 'Cleaning' }).click();
    await page.fill('#name', 'Test Customer');
    await page.fill('#contact', 'test@example.com');
    await page.locator('#quote-form button[type=submit]').click();
    await expect(page.locator('#err')).toContainText("didn't go through");
  });

  test('bots that fill the hidden field are dropped without sending', async ({ page }) => {
    let calls = 0;
    await page.route('https://formspree.io/**', (route) => { calls++; route.fulfill({ status: 200, body: '{}' }); });
    await page.locator('label.chip', { hasText: 'Cleaning' }).click();
    await page.fill('#name', 'Bot');
    await page.fill('#contact', 'bot@example.com');
    await page.evaluate(() => { document.getElementById('website-url').value = 'http://spam.example'; });
    await page.locator('#quote-form button[type=submit]').click();
    await expect(page.locator('#done-title')).toHaveText('Request sent');
    expect(calls).toBe(0);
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
