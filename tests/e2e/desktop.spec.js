// @ts-check
const { test, expect } = require('@playwright/test');
const {
  EMAIL,
  PASSWORD,
  takeScreenshot,
  loginUI,
  navigateDesktop,
} = require('./helpers');

test.describe('Pruebas funcionales de interfaz - escritorio', () => {
  test('TC-UI-01: el login valida campos vacíos y muestra error con credenciales incorrectas', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle(/Login - IPS Alma Vida/);
    await expect(page.locator('#formLogin')).toBeVisible();
    // Esperar la animación de entrada antes de capturar
    await page.waitForTimeout(700);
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
    await expect(page.locator('.counter-number').first()).toHaveText(/^\d+$/);
    // Esperar a que termine la animación de contadores (1.2 s) para la captura
    await page.waitForTimeout(1600);
    await takeScreenshot(page, '03-dashboard-desktop.png');

    await navigateDesktop(page, 'Empresas', '/empresas');
    await expect(page.locator('#tablaEmpresas tbody tr').first()).toBeVisible();
    await takeScreenshot(page, '04-empresas-listado-desktop.png');

    await navigateDesktop(page, 'Pacientes', '/pacientes');
    await expect(page.locator('#tablaPacientes tbody tr').first()).toBeVisible();
    await takeScreenshot(page, '05-pacientes-listado-desktop.png');

    await navigateDesktop(page, 'Citas', '/citas');
    await expect(page.locator('#tablaCitas tbody tr').first()).toBeVisible();
    await takeScreenshot(page, '06-citas-listado-desktop.png');

    await navigateDesktop(page, 'Calendario', '/calendario');
    await expect(page.locator('#calendar .fc-view-harness')).toBeVisible({ timeout: 30_000 });
    await takeScreenshot(page, '07-calendario-desktop.png');

    // Recargar una ruta interna conserva la sesión y la vista.
    await page.reload();
    await expect(page.locator('#calendar .fc-view-harness')).toBeVisible({ timeout: 30_000 });
  });

  test('TC-UI-03: CRUD completo de empresa desde la interfaz con validación y comunicación API', async ({ page }) => {
    await loginUI(page);
    await navigateDesktop(page, 'Empresas', '/empresas');
    await expect(page.locator('#tablaEmpresas tbody tr').first()).toBeVisible();

    const suffix = Date.now().toString().slice(-8);
    const nombre = `QA E2E Empresa ${suffix}`;
    const nit = `QA-E2E-${suffix}`;
    const telefonoInicial = '6015550101';
    const telefonoEditado = '6015550199';

    await page.locator('#btnCrear').click();
    const form = page.locator('#modalEmpresa #formEmpresa');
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

    await expect(page.locator('#modalEmpresa')).toHaveCount(0, { timeout: 20_000 });
    let row = page.locator('#tablaEmpresas tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(nit);
    await expect(row).toContainText(telefonoInicial);
    await expect(page.locator('#apiError')).toBeHidden();
    await takeScreenshot(page, '09-empresa-creada-desktop.png');

    // Edición (PATCH a la API)
    await row.locator('.btn-editar').click();
    const editForm = page.locator('#modalEmpresa #formEmpresa');
    await expect(editForm).toBeVisible();
    await expect(editForm.locator('input[name="nombre"]')).toHaveValue(nombre);
    await editForm.locator('input[name="telefono"]').fill(telefonoEditado);
    await editForm.locator('button[type="submit"]').click();

    await expect(page.locator('#modalEmpresa')).toHaveCount(0, { timeout: 20_000 });
    row = page.locator('#tablaEmpresas tbody tr').filter({ hasText: nombre });
    await expect(row).toContainText(telefonoEditado);

    // Eliminación (DELETE a la API)
    page.once('dialog', (dialog) => dialog.accept());
    await row.locator('.btn-eliminar').click();
    row = page.locator('#tablaEmpresas tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator('#apiError')).toBeHidden();
    await takeScreenshot(page, '10-empresa-eliminada-desktop.png');
  });

  test('TC-UI-04: validación y creación/eliminación de paciente desde la interfaz', async ({ page }) => {
    await loginUI(page);
    await navigateDesktop(page, 'Pacientes', '/pacientes');
    await expect(page.locator('#tablaPacientes tbody tr').first()).toBeVisible();

    const suffix = Date.now().toString().slice(-8);
    const nombre = `QA E2E Paciente ${suffix}`;
    const documento = `9${Date.now().toString().slice(-9)}`;

    await page.locator('#btnCrear').click();
    const form = page.locator('#modalPaciente #formPaciente');
    await expect(form).toBeVisible();

    // Validación en cliente: formulario vacío y documento inválido
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('input[name="nombre_completo"]')).toHaveClass(/is-invalid/);
    await expect(form.locator('select[name="empresa_id"]')).toHaveClass(/is-invalid/);
    await form.locator('input[name="nombre_completo"]').fill(nombre);
    await form.locator('input[name="numero_documento"]').fill('abc');
    await form.locator('input[name="numero_documento"]').blur();
    await expect(form.locator('input[name="numero_documento"]')).toHaveClass(/is-invalid/);
    await takeScreenshot(page, '11-paciente-validacion-formulario.png');

    await form.locator('select[name="tipo_documento"]').selectOption('CC');
    await form.locator('input[name="numero_documento"]').fill(documento);
    await form.locator('select[name="empresa_id"]').selectOption({ index: 1 });
    await form.locator('input[name="direccion"]').fill('Avenida 68 # 22-10');
    await form.locator('input[name="telefono"]').fill('6015550102');
    await form.locator('input[name="celular"]').fill('3105550102');
    const fecha = form.locator('input[name="fecha_nacimiento"]');
    await fecha.fill('1990-05-10');
    await expect(form.locator('input[name="edad"]')).not.toHaveValue('');
    await form.locator('input[name="eps"]').fill('Sura');
    await form.locator('input[name="contacto_emergencia"]').fill('3005550102');
    await form.locator('input[name="parentesco"]').fill('Hermana');

    await form.locator('button[type="submit"]').click();
    await expect(page.locator('#modalPaciente')).toHaveCount(0, { timeout: 20_000 });

    let row = page.locator('#tablaPacientes tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(documento);
    await expect(row).toContainText('Sura');
    await expect(page.locator('#apiError')).toBeHidden();
    await takeScreenshot(page, '12-paciente-creado-desktop.png');

    page.once('dialog', (dialog) => dialog.accept());
    await row.locator('.btn-eliminar').click();
    row = page.locator('#tablaPacientes tbody tr').filter({ hasText: nombre });
    await expect(row).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator('#apiError')).toBeHidden();
  });

  test('TC-UI-05: cierre de sesión invalida token y redirige al login', async ({ page }) => {
    await loginUI(page);
    const token = await page.evaluate(() => sessionStorage.getItem('apiToken'));

    await page.locator('.sidebar a.logout-link').click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 30_000 });
    await expect(page.locator('#formLogin')).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem('apiToken'))).toBeNull();
    await takeScreenshot(page, '13-logout-redirige-login-desktop.png');

    const reused = await page.request.get('/api/user', {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    });
    expect(reused.status()).toBe(401);

    // Una ruta protegida sin sesión devuelve al login.
    await page.goto('/pacientes');
    await page.waitForURL((url) => url.pathname === '/login');
  });

  test('TC-UI-06: reserva de cita con horas ocupadas, edición y eliminación', async ({ page }) => {
    await loginUI(page);
    await navigateDesktop(page, 'Citas', '/citas');

    // Fecha lejana y aleatoria para no chocar con datos existentes.
    const day = `2090-0${1 + (Date.now() % 9)}-1${Date.now() % 10}`;
    const patient = await chooseAppointment(page, day, '10:00');
    await page.locator('#formCita button[type="submit"]').click();
    await expect(page.locator('#modalCita')).toHaveCount(0);

    await page.locator('#buscador').fill(day.split('-').reverse().join('/'));
    const row = page.locator('#tablaCitas tbody tr').filter({ hasText: patient });
    await expect(row).toContainText('10:00 AM');

    // La misma hora aparece ocupada para otra cita del mismo examen.
    await chooseAppointment(page, day);
    await expect(page.locator('#formCita option[value="10:00"]')).toBeDisabled();
    await takeScreenshot(page, '19-cita-horas-ocupadas-desktop.png');
    await page.locator('#formCita .btn-volver').click();

    await row.locator('.btn-editar').click();
    await expect(page.locator('#formCita select[name="hora"]')).toHaveValue('10:00');
    await page.locator('#formCita select[name="hora"]').selectOption('11:00');
    await page.locator('#formCita button[type="submit"]').click();
    await expect(row).toContainText('11:00 AM');

    page.once('dialog', (dialog) => dialog.accept());
    await row.locator('.btn-eliminar').click();
    await expect(row).toHaveCount(0);
  });

  test('TC-UI-07: registro de una cuenta nueva y rechazo del correo repetido', async ({ page }) => {
    const email = `qa.registro.${Date.now()}@example.com`;
    const register = async () => {
      await page.goto('/register');
      await page.fill('input[name="nombre"]', 'QA Registro');
      await page.fill('input[name="email"]', email);
      await page.fill('input[name="password"]', 'QaRegistro2026!');
      await page.click('button[type="submit"]');
    };

    await register();
    await page.waitForURL((url) => url.pathname === '/login');
    await register();
    await expect(page.locator('#apiRegisterError')).toContainText('El correo ya está registrado.');
  });
});

/** Abre "Nueva Cita" y la diligencia con el primer paciente. Devuelve su nombre. */
async function chooseAppointment(page, day, hour) {
  await page.locator('#btnCrear').click();
  const form = page.locator('#formCita');
  await expect(form.locator('select[name="paciente_id"] option').nth(1)).toBeAttached();
  await form.locator('select[name="paciente_id"]').selectOption({ index: 1 });
  await form.locator('select[name="tipo_examen"]').selectOption('Sangre');
  await form.locator('input[name="fecha_dia"]').fill(day);
  await expect(form.locator('option[value="08:00"]')).toBeAttached();
  if (hour) await form.locator('select[name="hora"]').selectOption(hour);
  return (await form.locator('select[name="paciente_id"] option:checked').textContent()).trim();
}
