// @ts-check
const { test, expect } = require('@playwright/test');
const {
  EMAIL,
  PASSWORD,
  takeScreenshot,
  waitForContentFrame,
  loginUI,
  navigateDesktop,
} = require('./helpers');

test.describe('Pruebas funcionales de interfaz - escritorio', () => {
  test('TC-UI-01: el login valida campos vacíos y muestra error con credenciales incorrectas', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle(/Login - IPS Alma Vida/);
    await expect(page.locator('#formLogin')).toBeVisible();
    await takeScreenshot(page, '01-login-desktop.png');

    await page.click('button[type="submit"]');
    await expect(page.locator('input[name="email"]')).toHaveClass(/is-invalid/);
    await expect(page.locator('input[name="password"]')).toHaveClass(/is-invalid/);
    await expect(page.locator('.invalid-feedback').first()).toBeVisible();

    await page.fill('input[name="email"]', EMAIL);
    await page.fill('input[name="password"]', 'ClaveIncorrecta-QA!');
    await page.click('button[type="submit"]');

    const errorBox = page.locator('#apiLoginError');
    await expect(errorBox).toBeVisible();
    await expect(errorBox).toContainText('Las credenciales no son válidas.');
    await takeScreenshot(page, '02-login-error-credenciales-desktop.png');
  });

  test('TC-UI-02: login exitoso, dashboard y navegación por todos los módulos', async ({ page }) => {
    await loginUI(page);

    await expect(page.locator('.sidebar')).toContainText('QA ACA 2026');
    const dashboard = page.frame({ name: 'contenido' });
    await expect(dashboard.locator('.card-counter')).toHaveCount(4);
    await expect(dashboard.locator('.counter-number').first()).toHaveText(/^\d+$/);
    // Esperar a que termine la animación de contadores (1.2 s) para la captura
    await page.waitForTimeout(1600);
    await takeScreenshot(page, '03-dashboard-desktop.png');

    const empresas = await navigateDesktop(page, 'Empresas', '/frontend/app/views/empresas/listar.php');
    await expect(empresas.locator('#tablaEmpresas tbody tr').first()).toBeVisible();
    await takeScreenshot(page, '04-empresas-listado-desktop.png');

    const pacientes = await navigateDesktop(page, 'Pacientes', '/frontend/app/views/pacientes/listar.php');
    await expect(pacientes.locator('#tablaPacientes tbody tr').first()).toBeVisible();
    await takeScreenshot(page, '05-pacientes-listado-desktop.png');

    const citas = await navigateDesktop(page, 'Citas', '/frontend/app/views/citas/listar.php');
    await expect(citas.locator('#tablaCitas tbody tr').first()).toBeVisible();
    await takeScreenshot(page, '06-citas-listado-desktop.png');

    const calendario = await navigateDesktop(page, 'Calendario', '/frontend/app/views/dashboard/calendario.php');
    await expect(calendario.locator('#calendar')).toHaveClass(/fc/, { timeout: 30_000 });
    await expect(calendario.locator('#calendar .fc-view-harness')).toBeVisible({ timeout: 30_000 });
    await takeScreenshot(page, '07-calendario-desktop.png');
  });

  test('TC-UI-03: CRUD completo de empresa desde la interfaz con validación y comunicación API', async ({ page }) => {
    await loginUI(page);
    const frame = await navigateDesktop(page, 'Empresas', '/frontend/app/views/empresas/listar.php');
    await expect(frame.locator('#tablaEmpresas tbody tr').first()).toBeVisible();

    const suffix = Date.now().toString().slice(-8);
    const nombre = `QA E2E Empresa ${suffix}`;
    const nit = `QA-E2E-${suffix}`;
    const telefonoInicial = '6015550101';
    const telefonoEditado = '6015550199';

    await frame.locator('#btnCrear').click();
    const form = frame.locator('#contenidoModal #formEmpresa');
    await expect(form).toBeVisible();

    // Validación en cliente: formulario vacío
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('input[name="nombre"]')).toHaveClass(/is-invalid/);
    await expect(form.locator('input[name="nit"]')).toHaveClass(/is-invalid/);
    await expect(form.locator('.invalid-feedback').first()).toBeVisible();
    await takeScreenshot(page, '08-empresa-validacion-formulario.png');

    await form.locator('input[name="nombre"]').fill(nombre);
    await form.locator('input[name="nit"]').fill(nit);
    await form.locator('input[name="direccion"]').fill('Calle 26 # 13-45');
    await form.locator('input[name="telefono"]').fill(telefonoInicial);
    await form.locator('button[type="submit"]').click();

    await expect(frame.locator('#modalEmpresa')).not.toHaveClass(/show/, { timeout: 20_000 });
    let row = frame.locator('#tablaEmpresas tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(nit);
    await expect(row).toContainText(telefonoInicial);
    await expect(frame.locator('#apiError')).toBeHidden();
    await takeScreenshot(page, '09-empresa-creada-desktop.png');

    // Edición (PATCH a la API)
    await row.locator('.btn-editar').click();
    const editForm = frame.locator('#contenidoModal #formEmpresa');
    await expect(editForm).toBeVisible();
    await expect(editForm.locator('input[name="nombre"]')).toHaveValue(nombre);
    await editForm.locator('input[name="telefono"]').fill(telefonoEditado);
    await editForm.locator('button[type="submit"]').click();

    await expect(frame.locator('#modalEmpresa')).not.toHaveClass(/show/, { timeout: 20_000 });
    row = frame.locator('#tablaEmpresas tbody tr').filter({ hasText: nombre });
    await expect(row).toContainText(telefonoEditado);

    // Eliminación (DELETE a la API)
    page.once('dialog', (dialog) => dialog.accept());
    await row.locator('.btn-eliminar').click();
    row = frame.locator('#tablaEmpresas tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(0, { timeout: 20_000 });
    await expect(frame.locator('#apiError')).toBeHidden();
    await takeScreenshot(page, '10-empresa-eliminada-desktop.png');
  });

  test('TC-UI-04: validación y creación/eliminación de paciente desde la interfaz', async ({ page }) => {
    await loginUI(page);
    const frame = await navigateDesktop(page, 'Pacientes', '/frontend/app/views/pacientes/listar.php');
    await expect(frame.locator('#tablaPacientes tbody tr').first()).toBeVisible();

    const suffix = Date.now().toString().slice(-8);
    const nombre = `QA E2E Paciente ${suffix}`;
    const documento = `9${Date.now().toString().slice(-9)}`;

    await frame.locator('#btnCrear').click();
    const form = frame.locator('#contenidoModal #formPaciente');
    await expect(form).toBeVisible();

    // Validación en cliente: formulario vacío y documento inválido
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('input[name="nombre"]')).toHaveClass(/is-invalid/);
    await expect(form.locator('select[name="empresa_id"]')).toHaveClass(/is-invalid/);
    await form.locator('input[name="nombre"]').fill(nombre);
    await form.locator('input[name="documento"]').fill('abc');
    await form.locator('input[name="documento"]').blur();
    await expect(form.locator('input[name="documento"]')).toHaveClass(/is-invalid/);
    await takeScreenshot(page, '11-paciente-validacion-formulario.png');

    await form.locator('select[name="tipo_documento"]').selectOption('CC');
    await form.locator('input[name="documento"]').fill(documento);
    await form.locator('select[name="empresa_id"]').selectOption({ index: 1 });
    await form.locator('input[name="direccion"]').fill('Avenida 68 # 22-10');
    await form.locator('input[name="telefono"]').fill('6015550102');
    await form.locator('input[name="celular"]').fill('3105550102');
    const fecha = form.locator('input[name="fecha"]');
    await fecha.fill('1990-05-10');
    await fecha.dispatchEvent('change');
    await expect(form.locator('input[name="edad"]')).not.toHaveValue('');
    await form.locator('input[name="eps"]').fill('Sura');
    await form.locator('input[name="contacto"]').fill('3005550102');
    await form.locator('input[name="parentesco"]').fill('Hermana');

    await form.locator('button[type="submit"]').click();
    await expect(frame.locator('#modalPaciente')).not.toHaveClass(/show/, { timeout: 20_000 });

    let row = frame.locator('#tablaPacientes tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(documento);
    await expect(row).toContainText('Sura');
    await expect(frame.locator('#apiError')).toBeHidden();
    await takeScreenshot(page, '12-paciente-creado-desktop.png');

    page.once('dialog', (dialog) => dialog.accept());
    await row.locator('.btn-eliminar').click();
    row = frame.locator('#tablaPacientes tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(0, { timeout: 20_000 });
    await expect(frame.locator('#apiError')).toBeHidden();
  });

  test('TC-UI-05: cierre de sesión invalida token y redirige al login', async ({ page }) => {
    await loginUI(page);
    const frame = page.frame({ name: 'contenido' });
    await expect(frame.locator('.card-counter').first()).toBeVisible();

    await page.locator('.sidebar a.logout-link').click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 30_000 });
    await expect(page.locator('#formLogin')).toBeVisible();

    const storage = await page.evaluate(() => ({
      usuario: document.body.innerText,
      token: sessionStorage.getItem('apiToken'),
    }));
    expect(storage.token).toBeNull();
    await takeScreenshot(page, '13-logout-redirige-login-desktop.png');
  });
});
