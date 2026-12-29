const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const EMAIL = process.env.QA_EMAIL || 'qa.aca.2026@example.com';
const PASSWORD = process.env.QA_PASSWORD || 'QaAca2026!';
const CLOUD_URL = (process.env.QA_CLOUD_URL || 'https://ips-almavida-b3jte5r5va-ue.a.run.app').replace(/\/$/, '');
const screenshotsDir = process.env.QA_SCREENSHOTS_DIR || path.join(__dirname, '../../docs/qa/evidence/screenshots');

fs.mkdirSync(screenshotsDir, { recursive: true });

async function takeScreenshot(page, name, options = {}) {
  await page.screenshot({
    path: path.join(screenshotsDir, name),
    fullPage: options.fullPage ?? true,
  });
}

async function waitUntilIdle(page) {
  await expect(page.locator('#ipsLoadingOverlay')).not.toHaveClass(/is-visible/, { timeout: 20_000 });
}

async function loginUI(page, credentials = {}) {
  const email = credentials.email || EMAIL;
  const password = credentials.password || PASSWORD;

  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle(/Login - IPS Alma Vida/);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/', { timeout: 30_000 }),
    page.click('button[type="submit"]'),
  ]);

  await expect(page.locator('.card-counter').first()).toBeVisible({ timeout: 30_000 });
  await waitUntilIdle(page);
}

async function navigateDesktop(page, label, expectedPath) {
  await page.locator('.sidebar .menu-links a', { hasText: label }).click();
  await page.waitForURL((url) => url.pathname === expectedPath);
  await waitUntilIdle(page);
}

const hasHorizontalOverflow = (page) =>
  page.evaluate(() => {
    const content = document.querySelector('.app-content');
    return (
      document.documentElement.scrollWidth > window.innerWidth + 1 ||
      (!!content && content.scrollWidth > content.clientWidth + 1)
    );
  });

module.exports = {
  EMAIL,
  PASSWORD,
  CLOUD_URL,
  screenshotsDir,
  takeScreenshot,
  waitUntilIdle,
  loginUI,
  navigateDesktop,
  hasHorizontalOverflow,
};
