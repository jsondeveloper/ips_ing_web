// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');

const evidenceDir = path.join(__dirname, '../../docs/qa/evidence');
const reportDir = process.env.QA_PLAYWRIGHT_REPORT_DIR || path.join(evidenceDir, 'playwright-report');

module.exports = defineConfig({
  testDir: '.',
  timeout: 90_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: reportDir, open: 'never' }],
  ],
  use: {
    baseURL: process.env.QA_BASE_URL || 'http://127.0.0.1:8080',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    locale: 'es-CO',
  },
  projects: [
    {
      name: 'desktop',
      testMatch: /desktop\.spec\.js/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } },
    },
    {
      name: 'mobile',
      testMatch: /mobile\.spec\.js/,
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'tablet',
      testMatch: /tablet\.spec\.js/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true },
    },
    {
      name: 'cloud',
      testMatch: /cloud\.spec\.js/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } },
    },
  ],
});
