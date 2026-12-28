// @ts-check
const { test, expect } = require('@playwright/test');
const { loginUI, navigateDesktop, takeScreenshot, hasHorizontalOverflow } = require('./helpers');

test.describe('Pruebas funcionales de interfaz - tablet', () => {
  test('TC-TAB-01: todos los módulos se adaptan sin desplazamiento horizontal', async ({ page }) => {
    await loginUI(page);
    await expect(page.locator('.sidebar')).toBeVisible();
    await page.waitForTimeout(1600);
    expect(await hasHorizontalOverflow(page)).toBeFalsy();
    await takeScreenshot(page, '20-dashboard-tablet.png', { fullPage: false });

    for (const [label, path, ready] of [
      ['Empresas', '/empresas', '#tablaEmpresas tbody tr'],
      ['Pacientes', '/pacientes', '#tablaPacientes tbody tr'],
      ['Citas', '/citas', '#tablaCitas tbody tr'],
      ['Calendario', '/calendario', '#calendar .fc-view-harness'],
    ]) {
      await navigateDesktop(page, label, path);
      await expect(page.locator(ready).first()).toBeVisible();
      expect(await hasHorizontalOverflow(page), `${label} se desborda`).toBeFalsy();
      await takeScreenshot(page, `21-${path.slice(1)}-tablet.png`, { fullPage: false });
    }
  });
});
