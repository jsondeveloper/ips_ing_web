// @ts-check
const { test, expect } = require('@playwright/test');
const { EMAIL, PASSWORD, takeScreenshot, waitUntilIdle, hasHorizontalOverflow } = require('./helpers');

test.describe('Pruebas funcionales de interfaz - móvil', () => {
  test('TC-MOB-01: login, validación, dashboard y menú offcanvas en viewport móvil', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#formLogin')).toBeVisible();

    let overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBeFalsy();

    // Validación en móvil
    await page.click('button[type="submit"]');
    await expect(page.locator('input[name="email"]')).toHaveClass(/is-invalid/);
    await expect(page.locator('.invalid-feedback').first()).toBeVisible();
    await takeScreenshot(page, '14-login-movil.png', { fullPage: false });

    // Login real
    await page.fill('input[name="email"]', EMAIL);
    await page.fill('input[name="password"]', PASSWORD);
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/', { timeout: 30_000 }),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.locator('.card-counter').first()).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.sidebar')).toBeHidden();

    await waitUntilIdle(page);
    const menuButton = page.getByRole('button', { name: 'Abrir menú de navegación' });
    await expect(menuButton).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBeFalsy();
    // Esperar a que termine la animación de contadores para la captura
    await page.waitForTimeout(1600);
    await takeScreenshot(page, '15-dashboard-movil.png', { fullPage: false });

    // Abrir menú offcanvas
    await menuButton.click();
    const menu = page.locator('#menu');
    await expect(menu).toHaveClass(/show/);
    await expect(menu.locator('.menu-links a')).toHaveCount(5);
    await page.waitForTimeout(600);
    await takeScreenshot(page, '16-menu-offcanvas-movil.png', { fullPage: false });

    // Navegar a Empresas desde el menú móvil
    await menu.locator('.menu-links a', { hasText: 'Empresas' }).click();
    await expect(page.locator('#tablaEmpresas tbody tr').first()).toBeVisible();
    await expect(menu).toHaveCount(0);
    expect(await hasHorizontalOverflow(page)).toBeFalsy();
    await takeScreenshot(page, '17-empresas-movil.png', { fullPage: false });
  });
});
