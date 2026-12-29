// @ts-check
const { test, expect } = require('@playwright/test');
const { EMAIL, PASSWORD, CLOUD_URL, takeScreenshot } = require('./helpers');

test.describe('Verificación de conectividad con el entorno cloud (Google Cloud Run)', () => {
  test('TC-CLOUD-01: el sitio público responde y la API autentica contra el entorno desplegado', async ({ page, request }) => {
    // 1. Disponibilidad de la interfaz desplegada en Google Cloud Run
    const pageResponse = await page.goto(`${CLOUD_URL}/login`, {
      waitUntil: 'domcontentloaded',
      timeout: 90_000,
    });
    expect(pageResponse?.status()).toBe(200);
    await expect(page).toHaveTitle(/Login - IPS Alma Vida/);
    await expect(page.locator('#formLogin')).toBeVisible();
    const logo = page.locator('img.logo');
    await expect(logo).toBeVisible();
    await expect
      .poll(() => logo.evaluate((img) => img.complete && img.naturalWidth > 0), { timeout: 30_000 })
      .toBe(true);
    await page.waitForTimeout(600);
    await takeScreenshot(page, '18-cloud-run-login.png', { fullPage: false });

    // 2. Comunicación cliente -> API cloud: autenticación
    const loginResponse = await request.post(`${CLOUD_URL}/api/login`, {
      data: { email: EMAIL, password: PASSWORD },
      headers: { Accept: 'application/json' },
      timeout: 90_000,
    });
    expect(loginResponse.status()).toBe(200);
    const loginPayload = await loginResponse.json();
    expect(typeof loginPayload.token).toBe('string');
    expect(loginPayload.token.length).toBeGreaterThan(20);

    // 3. Consulta autenticada a la API cloud
    const empresasResponse = await request.get(`${CLOUD_URL}/api/empresas`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${loginPayload.token}`,
      },
      timeout: 90_000,
    });
    expect(empresasResponse.status()).toBe(200);
    const empresasPayload = await empresasResponse.json();
    expect(Array.isArray(empresasPayload.data)).toBeTruthy();

    // 4. Protección de rutas en cloud
    const unauthorizedResponse = await request.get(`${CLOUD_URL}/api/pacientes`, {
      headers: { Accept: 'application/json' },
      timeout: 90_000,
    });
    expect(unauthorizedResponse.status()).toBe(401);
    const unauthorizedPayload = await unauthorizedResponse.json();
    expect(unauthorizedPayload.error.code).toBe('UNAUTHENTICATED');
  });
});
