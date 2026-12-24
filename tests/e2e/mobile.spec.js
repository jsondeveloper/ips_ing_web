// @ts-check
const { test, expect } = require('@playwright/test');
const { EMAIL, PASSWORD, takeScreenshot, waitForContentFrame } = require('./helpers');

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
      page.waitForURL((url) => url.pathname === '/' || url.pathname === '', { timeout: 30_000 }),
      page.click('button[type="submit"]'),
    ]);

    const dashboard = await waitForContentFrame(page, '/frontend/app/views/dashboard/index.php');
    await expect(dashboard.locator('.card-counter').first()).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.sidebar')).toBeHidden();

    const menuButton = page.locator('button[data-bs-target="#menu"]');
    await expect(menuButton).toBeVisible();
    overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBeFalsy();
    // Esperar a que termine la animación de contadores para la captura
    await page.waitForTimeout(1600);
    await takeScreenshot(page, '15-dashboard-movil.png', { fullPage: false });

    // Abrir menú offcanvas
    await menuButton.click();
    const menu = page.locator('#menu');
    await expect(menu).toHaveClass(/show/);
    await expect(menu.locator('.menu-links a')).toHaveCount(5);
    await takeScreenshot(page, '16-menu-offcanvas-movil.png', { fullPage: false });

    // Navegar a Empresas desde el menú móvil
    await menu.locator('.menu-links a', { hasText: 'Empresas' }).click();
    const empresas = await waitForContentFrame(page, '/frontend/app/views/empresas/listar.php');
    await expect(empresas.locator('#tablaEmpresas tbody tr').first()).toBeVisible();
    await expect(menu).not.toHaveClass(/show/);
    await takeScreenshot(page, '17-empresas-movil.png', { fullPage: false });
  });
});
