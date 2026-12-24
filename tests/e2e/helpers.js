const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const EMAIL = process.env.QA_EMAIL || 'qa.aca.2026@example.com';
const PASSWORD = process.env.QA_PASSWORD || 'QaAca2026!';
const CLOUD_URL = (process.env.QA_CLOUD_URL || 'https://ips-ing-web.onrender.com').replace(/\/$/, '');
const screenshotsDir = path.join(__dirname, '../../docs/qa/evidence/screenshots');

fs.mkdirSync(screenshotsDir, { recursive: true });

async function takeScreenshot(page, name, options = {}) {
  await page.screenshot({
    path: path.join(screenshotsDir, name),
    fullPage: options.fullPage ?? true,
  });
}

async function waitForContentFrame(page, expectedPath) {
  await expect
    .poll(
      () => {
        const frame = page.frame({ name: 'contenido' });
        return frame ? frame.url() : '';
      },
      { timeout: 30_000 },
    )
    .toContain(expectedPath);

  const frame = page.frame({ name: 'contenido' });
  if (!frame) throw new Error('No se encontró el iframe de contenido');
  await expect(page.locator('#ipsLoadingOverlay')).not.toHaveClass(/is-visible/, { timeout: 20_000 });
  return frame;
}

async function loginUI(page, credentials = {}) {
  const email = credentials.email || EMAIL;
  const password = credentials.password || PASSWORD;

  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle(/Login - IPS Alma Vida/);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/' || url.pathname === '', { timeout: 30_000 }),
    page.click('button[type="submit"]'),
  ]);

  const frame = await waitForContentFrame(page, '/frontend/app/views/dashboard/index.php');
  await expect(frame.locator('.card-counter').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#ipsLoadingOverlay')).not.toHaveClass(/is-visible/, { timeout: 20_000 });
  return frame;
}

async function navigateDesktop(page, label, expectedPath) {
  await page.locator('.sidebar .menu-links a', { hasText: label }).click();
  return waitForContentFrame(page, expectedPath);
}

module.exports = {
  EMAIL,
  PASSWORD,
  CLOUD_URL,
  screenshotsDir,
  takeScreenshot,
  waitForContentFrame,
  loginUI,
  navigateDesktop,
};
