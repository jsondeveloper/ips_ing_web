# Actividad 5 — Validación y Aseguramiento de Calidad (QA)

**Asignatura:** Ingeniería Web  
**Docente:** Pedro Daniel Ospina Arias  
**Producto:** Suite de validación para el sitio web full-stack **IPS Alma Vida** (frontend PHP + API REST Laravel 13 + MongoDB Atlas)  
**Actividad:** ACA — Actividad de Conocimiento Aplicado 5 (pruebas API, unitarias/integración, funcionales UI, responsividad y conectividad cloud)  
**Responsable de esta entrega:** _[Escribir aquí el nombre del estudiante]_

---

## 1. Objetivo y alcance

Esta entrega implementa y ejecuta la batería formal de validación de la Actividad 5 sobre IPS Alma Vida:

1. **Pruebas de API REST (Postman/Newman):** colección con más de 8 solicitudes (38 en total), cubriendo `GET`, `POST`, `PUT`, `PATCH` y `DELETE`, casos exitosos y de error (`200`, `201`, `204`, `400`, `401`, `404`, `405`, `409`), con scripts de aserción automáticos.
2. **Pruebas unitarias y de integración (PHPUnit):** 20 pruebas automatizadas sobre modelos, validaciones, controladores/API y seeder; 12 de ellas agregadas específicamente para QA.
3. **Pruebas funcionales de interfaz y responsividad (Playwright):** flujos de login, validación de formularios, CRUD de empresas y pacientes desde la interfaz, navegación completa, cierre de sesión, versión móvil con menú offcanvas y verificación de comunicación cliente–API–nube.
4. **Verificación de comunicación con el entorno cloud:** validación del despliegue público en Render (`https://ips-ing-web.onrender.com`) desde Newman y Playwright.
5. **Evidencia reproducible:** reportes HTML, logs de ejecución y 20 capturas de pantalla.

> **Nota de alcance:** durante la ejecución de QA se detectaron defectos que bloqueaban casos de prueba (actualización de empresa por API, respuestas de error de autenticación sin `Accept: application/json` y conversión de ObjectId en formularios modales). Se aplicaron correcciones mínimas y se agregaron pruebas de regresión. Los cambios están en el repositorio local y, para verse reflejados en Render, deben subirse a la rama y redesplegarse.

---

## 2. Entornos y credenciales de prueba

| Entorno | URL | Uso en la evidencia |
|---|---|---|
| Local (PHP 8.4.29 + MongoDB 8.0.4 + router de pruebas) | `http://127.0.0.1:8080` | Suite completa: Newman (34 requests / 101 aserciones), PHPUnit (20 tests / 258 aserciones), Playwright escritorio y móvil |
| Cloud (Render) | `https://ips-ing-web.onrender.com` | Verificación de conectividad: Newman (4 requests / 11 aserciones) y Playwright (`TC-CLOUD-01`, captura de login público) |

**Usuario de prueba creado para la evidencia (solo entorno demo/QA):**

- Correo: `qa.aca.2026@example.com`
- Contraseña: `QaAca2026!`
- Nombre: `QA ACA 2026`

La cuenta se creó a través del flujo de registro (`/register` / `POST /auth/register`) tanto en la base local como en el entorno compartido de Render. No corresponde a una cuenta real ni a credenciales de MongoDB Atlas. Para producción se recomienda cambiar la contraseña o eliminar la cuenta de prueba.

---

## 3. Inventario y matriz de pruebas

### 3.1 Pruebas de API REST — colección Postman + Newman

**Archivos:**

- Colección: [`tests/postman/IPS-Alma-Vida.postman_collection.json`](../tests/postman/IPS-Alma-Vida.postman_collection.json)
- Entorno local: [`tests/postman/IPS-Alma-Vida-Local.postman_environment.json`](../tests/postman/IPS-Alma-Vida-Local.postman_environment.json)
- Entorno Render: [`tests/postman/IPS-Alma-Vida-Render.postman_environment.json`](../tests/postman/IPS-Alma-Vida-Render.postman_environment.json)

**Resultado local (Newman):** 34 solicitudes, 101 aserciones, 0 fallidas, 29.5 s.  
**Resultado cloud Render (Newman):** 4 solicitudes, 11 aserciones, 0 fallidas, 17.9 s.

#### 3.1.1 Autenticación y seguridad

| ID | Método | Endpoint | Escenario | Resultado esperado | Resultado |
|---|---|---|---|---|---|
| API-AUT-01 | POST | `/api/login` | Login con credenciales válidas; guarda `apiToken` y `timestamp` | 200, `token` y datos de usuario | PASS |
| API-AUT-02 | POST | `/api/login` | Contraseña incorrecta | 401 `UNAUTHENTICATED` | PASS |
| API-AUT-03 | POST | `/api/login` | Correo inválido y contraseña vacía | 400 `VALIDATION_ERROR` con `details.email` y `details.password` | PASS |
| API-AUT-04 | GET | `/api/empresas` | Solicitud sin token Bearer | 401 `UNAUTHENTICATED` | PASS |
| API-AUT-05 | GET | `/api/empresas` | Token Bearer inválido | 401 `UNAUTHENTICATED` | PASS |
| API-AUT-06 | DELETE | `/api/empresas` | Método no permitido sobre colección | 405 `METHOD_NOT_ALLOWED` | PASS |

#### 3.1.2 Empresas

| ID | Método | Endpoint | Escenario | Resultado esperado | Resultado |
|---|---|---|---|---|---|
| API-EMP-01 | POST | `/api/empresas` | Crear empresa válida (guarda `empresaId`) | 201; `cantidad_empleados = 0` | PASS |
| API-EMP-02 | GET | `/api/empresas` | Listado e inclusión de la empresa creada | 200, arreglo con la empresa | PASS |
| API-EMP-03 | GET | `/api/empresas/{empresaId}` | Consulta por id | 200, datos de la empresa | PASS |
| API-EMP-04 | PATCH | `/api/empresas/{empresaId}` | Actualización parcial de teléfono | 200, teléfono actualizado y nombre conservado | PASS |
| API-EMP-05 | PUT | `/api/empresas/{empresaId}` | Reemplazo total de campos | 200, campos reemplazados | PASS |
| API-EMP-06 | POST | `/api/empresas` | Nombre vacío | 400 `VALIDATION_ERROR`, `details.nombre` | PASS |
| API-EMP-07 | POST | `/api/empresas` | NIT duplicado (índice único) | 409 `DATA_CONFLICT` | PASS |

#### 3.1.3 Pacientes

| ID | Método | Endpoint | Escenario | Resultado esperado | Resultado |
|---|---|---|---|---|---|
| API-PAC-01 | POST | `/api/pacientes` | Crear paciente asociado a empresa (guarda `pacienteId`) | 201, paciente con nombre de empresa | PASS |
| API-PAC-02 | POST | `/api/pacientes` | `empresa_id` inexistente | 400 `VALIDATION_ERROR`, `details.empresa_id` | PASS |
| API-PAC-03 | POST | `/api/pacientes` | `numero_documento` duplicado | 400 `VALIDATION_ERROR`, `details.numero_documento` | PASS |
| API-PAC-04 | GET | `/api/pacientes` | Listado e inclusión del paciente | 200, arreglo con empresa | PASS |
| API-PAC-05 | GET | `/api/pacientes/{pacienteId}` | Consulta por id | 200, datos del paciente | PASS |
| API-PAC-06 | PATCH | `/api/pacientes/{pacienteId}` | Actualización parcial de EPS y edad | 200, cambios persistidos | PASS |
| API-PAC-07 | GET | `/api/pacientes/507f1f77bcf86cd799439011` | Recurso inexistente | 404 `NOT_FOUND` | PASS |

#### 3.1.4 Citas

| ID | Método | Endpoint | Escenario | Resultado esperado | Resultado |
|---|---|---|---|---|---|
| API-CIT-01 | POST | `/api/citas` | Crear cita válida (guarda `citaId`) | 201, cita con paciente/empresa | PASS |
| API-CIT-02 | POST | `/api/citas` | `paciente_id` inexistente | 400 `VALIDATION_ERROR`, `details.paciente_id` | PASS |
| API-CIT-03 | POST | `/api/citas` | Fecha inválida | 400 `VALIDATION_ERROR`, `details.fecha_cita` | PASS |
| API-CIT-04 | GET | `/api/citas` | Listado e inclusión de la cita | 200, arreglo con la cita | PASS |
| API-CIT-05 | GET | `/api/citas/{citaId}` | Consulta por id | 200, datos de la cita | PASS |
| API-CIT-06 | PUT | `/api/citas/{citaId}` | Reemplazo total de cita | 200, examen/fecha actualizados | PASS |
| API-CIT-07 | PATCH | `/api/citas/{citaId}` | Actualización parcial de examen | 200, solo examen cambia | PASS |
| API-CIT-08 | DELETE | `/api/citas/{citaId}` | Eliminar cita | 204 sin contenido | PASS |
| API-CIT-09 | GET | `/api/citas/{citaId}` | Consultar cita eliminada | 404 `NOT_FOUND` | PASS |

#### 3.1.5 Limpieza y cierre de sesión

| ID | Método | Endpoint | Escenario | Resultado esperado | Resultado |
|---|---|---|---|---|---|
| API-LIM-01 | DELETE | `/api/pacientes/{pacienteId}` | Eliminar paciente de prueba | 204 | PASS |
| API-LIM-02 | GET | `/api/pacientes/{pacienteId}` | Confirmar eliminación | 404 `NOT_FOUND` | PASS |
| API-LIM-03 | DELETE | `/api/empresas/{empresaId}` | Eliminar empresa de prueba | 204 | PASS |
| API-LIM-04 | POST | `/api/logout` | Cerrar sesión y revocar token | 204 | PASS |
| API-LIM-05 | GET | `/api/empresas` | Reutilizar token revocado | 401 `UNAUTHENTICATED` | PASS |

#### 3.1.6 Conectividad Cloud (Render) — carpeta 6

| ID | Método | Endpoint | Escenario | Resultado esperado | Resultado |
|---|---|---|---|---|---|
| CLOUD-API-01 | POST | `https://ips-ing-web.onrender.com/api/login` | Autenticación contra entorno desplegado | 200, token Bearer | PASS |
| CLOUD-API-02 | GET | `https://ips-ing-web.onrender.com/api/empresas` | Consulta autenticada en cloud | 200, arreglo `data` | PASS |
| CLOUD-API-03 | GET | `https://ips-ing-web.onrender.com/api/citas` | Consulta autenticada de citas en cloud | 200, arreglo `data` | PASS |
| CLOUD-API-04 | GET | `https://ips-ing-web.onrender.com/api/pacientes` | Ruta protegida sin token | 401 `UNAUTHENTICATED` | PASS |

**Evidencias API:**

- Reporte HTML local: [postman-report.html](qa/evidence/postman-report.html) · Captura: [19-postman-report-local.png](qa/evidence/screenshots/19-postman-report-local.png)
- Reporte HTML cloud: [postman-cloud-report.html](qa/evidence/postman-cloud-report.html) · Captura: [20-postman-report-cloud.png](qa/evidence/screenshots/20-postman-report-cloud.png)
- Logs: [newman-local.txt](qa/evidence/newman-local.txt) · [newman-cloud.txt](qa/evidence/newman-cloud.txt)

---

### 3.2 Pruebas unitarias y de integración — PHPUnit

**Archivo nuevo:** [`backend/tests/Feature/ApiQaTest.php`](../backend/tests/Feature/ApiQaTest.php)  
**Archivos existentes ampliados/ejecutados:** `ApiTest.php`, `CalendarDemoSeederTest.php`, `ExampleTest.php`.

**Resultado:** `OK (20 tests, 258 assertions)`, PHP 8.4.29, PHPUnit 12.5.50, 0 fallos.

| Test (ApiQaTest) | Tipo | Qué valida | Resultado |
|---|---|---|---|
| `test_all_protected_endpoints_require_authentication` | Integración/seguridad | 14 combinaciones método/endpoint sin token responden 401 `UNAUTHENTICATED` | PASS |
| `test_invalid_bearer_token_is_rejected` | Integración/seguridad | Token Bearer inválido responde 401 | PASS |
| `test_api_errors_are_json_even_without_accept_header` | Integración/contrato | `/api/*` responde JSON 401 aunque el cliente no envíe `Accept: application/json` | PASS |
| `test_login_validation_errors_return_structured_400` | Integración/validación | Campos vacíos y correo inválido en login devuelven 400 estructurado | PASS |
| `test_empresa_full_crud_and_patient_count` | Integración/CRUD | Crear, listar, consultar, PATCH, PUT, conteo de pacientes y eliminar empresa con desvinculación de pacientes | PASS |
| `test_paciente_crud_and_validation_rules` | Integración/CRUD | Validaciones de paciente (nombre, empresa inexistente, fecha futura, documento duplicado), PATCH y DELETE | PASS |
| `test_cita_crud_validation_and_cascade_delete` | Integración/CRUD | Validaciones de cita (paciente, fecha, examen), POST/GET/PUT/PATCH/DELETE y borrado en cascada al eliminar paciente | PASS |
| `test_missing_resources_return_404_with_error_code` | Integración/errores | GET y DELETE de recursos inexistentes en los tres recursos devuelven 404 `NOT_FOUND` | PASS |
| `test_unsupported_http_methods_return_405` | Integración/errores | `DELETE /api/empresas` y `PUT /api/citas` devuelven 405 `METHOD_NOT_ALLOWED` | PASS |
| `test_duplicate_empresa_nit_returns_controlled_conflict` | Integración/integridad | NIT duplicado se traduce en 409 `DATA_CONFLICT` | PASS |
| `test_logout_revokes_only_the_current_token` | Integración/seguridad | Logout revoca el token actual, invalida su uso y conserva otra sesión activa | PASS |
| `test_expediente_y_relaciones_mantienen_integridad_en_eliminacion` | Integración/integridad | Eliminar empresa desvincula pacientes; citas del paciente se conservan; eliminar paciente elimina sus citas | PASS |

**Pruebas preexistentes ejecutadas y aprobadas (8):** 5 en `Tests\Feature\Api`, 1 en `Tests\Feature\CalendarDemoSeeder` y 2 de ejemplo (`Feature` y `Unit`).

**Evidencia PHPUnit:** [phpunit.txt](qa/evidence/phpunit.txt)

---

### 3.3 Pruebas funcionales de interfaz y responsividad — Playwright

**Ubicación de la suite:** [`tests/e2e/`](../tests/e2e) (`desktop.spec.js`, `mobile.spec.js`, `cloud.spec.js`, `playwright.config.js`).  
**Resultado:** 7 pruebas aprobadas, 0 fallos (1.2 min), en Chromium con viewport escritorio `1366×900` y móvil Pixel 5 (`393×851`).

| ID | Prueba | Viewport | Flujo validado | Resultado | Capturas |
|---|---|---|---|---|---|
| TC-UI-01 | Login: validación y credenciales incorrectas | Escritorio | Campos vacíos marcan `.is-invalid` y muestran feedback; credenciales erróneas muestran “Las credenciales no son válidas.” | PASS | [01](qa/evidence/screenshots/01-login-desktop.png), [02](qa/evidence/screenshots/02-login-error-credenciales-desktop.png) |
| TC-UI-02 | Login exitoso, dashboard y navegación por módulos | Escritorio | Autenticación de sesión + token; dashboard con 4 contadores y gráficas; navegación a Empresas, Pacientes, Citas y Calendario vía iframe | PASS | [03](qa/evidence/screenshots/03-dashboard-desktop.png), [04](qa/evidence/screenshots/04-empresas-listado-desktop.png), [05](qa/evidence/screenshots/05-pacientes-listado-desktop.png), [06](qa/evidence/screenshots/06-citas-listado-desktop.png), [07](qa/evidence/screenshots/07-calendario-desktop.png) |
| TC-UI-03 | CRUD de empresa desde la interfaz | Escritorio | Validación de formulario vacío; crear empresa vía API; editar teléfono (PATCH); eliminar empresa (DELETE) con confirmación; sin errores de API | PASS | [08](qa/evidence/screenshots/08-empresa-validacion-formulario.png), [09](qa/evidence/screenshots/09-empresa-creada-desktop.png), [10](qa/evidence/screenshots/10-empresa-eliminada-desktop.png) |
| TC-UI-04 | Validación y creación/eliminación de paciente | Escritorio | Formulario vacío y documento no numérico inválidos; creación de paciente con empresa asociada vía API; edad calculada al elegir fecha; eliminación desde la tabla | PASS | [11](qa/evidence/screenshots/11-paciente-validacion-formulario.png), [12](qa/evidence/screenshots/12-paciente-creado-desktop.png) |
| TC-UI-05 | Cierre de sesión | Escritorio | Logout revoca token, limpia `sessionStorage.apiToken` y redirige a `/login` | PASS | [13](qa/evidence/screenshots/13-logout-redirige-login-desktop.png) |
| TC-MOB-01 | Login y navegación móvil con menú offcanvas | Móvil (Pixel 5) | Sin desbordamiento horizontal; validación de login en móvil; dashboard adaptable; barra lateral oculta y menú offcanvas con 5 opciones; navegación a Empresas | PASS | [14](qa/evidence/screenshots/14-login-movil.png), [15](qa/evidence/screenshots/15-dashboard-movil.png), [16](qa/evidence/screenshots/16-menu-offcanvas-movil.png), [17](qa/evidence/screenshots/17-empresas-movil.png) |
| TC-CLOUD-01 | Conectividad con Render | Escritorio + API | `/login` público responde 200; login API en cloud devuelve token; `GET /api/empresas` autenticado responde 200; `GET /api/pacientes` sin token responde 401 | PASS | [18](qa/evidence/screenshots/18-cloud-render-login.png) |

**Evidencias Playwright:**

- Reporte HTML: [playwright-report/index.html](qa/evidence/playwright-report/index.html)
- Log de ejecución: [playwright-run.txt](qa/evidence/playwright-run.txt)
- Capturas: carpeta [screenshots](qa/evidence/screenshots)

---

## 4. Defectos detectados y correcciones aplicadas

| ID | Severidad | Hallazgo | Evidencia / prueba que lo detectó | Corrección |
|---|---|---|---|---|
| DEF-01 | Alta | `PATCH/PUT /api/empresas/{id}` devolvía 500 por `loadCount(['pacientes as cantidad_empleados'])` sobre una relación inexistente en `Empresa` | `test_empresa_full_crud_and_patient_count`, `TC-UI-03` (al editar empresa) | En `EmpresaController::update` se calcula el conteo con `Paciente::where('empresa_id', ...)->count()`, igual que `store`/`show` |
| DEF-02 | Alta | Una petición no autenticada a `/api/*` sin cabecera `Accept: application/json` devolvía 500 (`Route [login] not defined`) en lugar de 401 JSON | `GET /api/empresas` con `curl` sin `Accept`, `test_api_errors_are_json_even_without_accept_header` | En `backend/bootstrap/app.php`, `redirectGuestsTo` devuelve `null` para `api/*`, permitiendo que el manejador de excepciones responda 401 JSON |
| DEF-03 | Media | La colección Postman original incluía ObjectIds sin comillas en el JSON y NIT de más de 20 caracteres, causando 400 en los requests de creación/actualización | Ejecución Newman inicial | Se corrigió el generador/colección: comillas en `empresa_id`/`paciente_id`, `timestamp` corto compatible con `max:20`, cabecera `Accept`, 38 solicitudes y carpetas organizadas |
| DEF-04 | Media | Formularios modales de pacientes y citas convertían ObjectIds con `Number(...)`, produciendo `NaN`/`null` y errores 400 al guardar desde la interfaz | Análisis de `pacientes/listar.php` y `citas/listar.php`; `TC-UI-04` | Se envían los ids como string (`values.empresa_id || null`, `values.paciente`) |

### Observaciones abiertas (recomendaciones para siguientes iteraciones)

- Los controladores PHP heredados (`frontend/app/controllers/PacienteController.php`, `EmpresaController.php`, `CitaController.php`, `AuthController.php`) aún no aplican autenticación de sesión, CSRF ni rate limiting en todas sus acciones. Aunque los formularios modales ya usan la API Laravel, se recomienda proteger estos endpoints o retirarlos cuando la migración a la API esté completa.
- El despliegue de Render validado corresponde a la versión ya publicada. Las correcciones DEF-01, DEF-02 y DEF-04 deben incluirse en un commit/push y redesplegarse en Render para que la nube las refleje.
- Las pruebas usan cuentas y datos ficticios de QA. No incluir credenciales reales de MongoDB Atlas ni claves `APP_KEY` en el repositorio.

---

## 5. Reproducción de la suite

### 5.1 Aplicación local

Opción recomendada (Docker Compose, ver [README](../README.md)):

```powershell
Copy-Item .env.example .env   # configurar MONGODB_URI, MONGODB_DATABASE y LARAVEL_APP_KEY
docker compose up --build -d
```

La evidencia local de esta entrega se ejecutó sin Docker, con PHP 8.4.29 (extensiones `mongodb`, `mbstring`, `openssl`, `curl`, `fileinfo`, `zip`), Composer y MongoDB 8.0 local en `127.0.0.1:27017`:

```powershell
# Backend: dependencias y datos de demostración
cd backend
composer install
php artisan db:seed --force
cd ..

# Servidor local con router que reproduce las reglas de .htaccess (Windows/PowerShell)
$env:APP_ENV="local"; $env:APP_DEBUG="true"; $env:APP_KEY="base64:<clave_generada>"
$env:APP_URL="http://127.0.0.1:8080"; $env:DB_CONNECTION="mongodb"
$env:MONGODB_URI="mongodb://127.0.0.1:27017"; $env:MONGODB_DATABASE="ips_almavida"
$env:SESSION_DRIVER="file"; $env:CACHE_STORE="file"; $env:QUEUE_CONNECTION="sync"
php -S 127.0.0.1:8080 -t . tests/e2e/router.php
```

Crear el usuario de prueba una sola vez desde `/register` (o reutilizar `qa.aca.2026@example.com` / `QaAca2026!` si ya existe en la base).

### 5.2 Postman / Newman

En Postman: importar la colección y el entorno `IPS-Alma-Vida-Local` (o `Render`), escribir `email` y `password` en el entorno y ejecutar con Collection Runner.

Con Newman (desde la raíz, con `newman` y `newman-reporter-htmlextra` instalados):

```powershell
$env:EMAIL="qa.aca.2026@example.com"; $env:PASSWORD="QaAca2026!"

newman run tests/postman/IPS-Alma-Vida.postman_collection.json `
  -e tests/postman/IPS-Alma-Vida-Local.postman_environment.json `
  --env-var "email=$env:EMAIL" --env-var "password=$env:PASSWORD" `
  --folder "1. Autenticación y seguridad" --folder "2. Empresas" `
  --folder "3. Pacientes" --folder "4. Citas" --folder "5. Limpieza y cierre de sesión" `
  --reporters cli,htmlextra --reporter-htmlextra-export docs/qa/evidence/postman-report.html

# Solo conectividad cloud
newman run tests/postman/IPS-Alma-Vida.postman_collection.json `
  -e tests/postman/IPS-Alma-Vida-Render.postman_environment.json `
  --env-var "email=$env:EMAIL" --env-var "password=$env:PASSWORD" `
  --folder "6. Verificación de Conectividad Cloud (Render)" `
  --reporters cli,htmlextra --reporter-htmlextra-export docs/qa/evidence/postman-cloud-report.html
```

### 5.3 PHPUnit

```powershell
cd backend
php artisan test --testdox
```

Con Docker Compose:

```powershell
docker compose exec web sh -c "cd backend && php artisan test"
```

Las pruebas usan `MONGODB_DATABASE=ips_almavida_testing` (configurado en `phpunit.xml`) y limpian sus colecciones; nunca apuntar la suite a la base de producción.

### 5.4 Playwright (UI y móvil)

```powershell
cd tests/e2e
npm install
npx playwright install chromium
$env:QA_BASE_URL="http://127.0.0.1:8080"
# Opcionales: $env:QA_EMAIL, $env:QA_PASSWORD, $env:QA_CLOUD_URL
npm test
npm run report
```

Proyectos disponibles: `npm run test:desktop`, `npm run test:mobile`, `npm run test:cloud`.

---

## 6. Conclusión

La Actividad 5 queda soportada con evidencia ejecutada y reproducible: 38 solicitudes Postman (34 locales + 4 cloud), 101 aserciones API locales y 11 en nube sin fallos, 20 pruebas PHPUnit (258 aserciones) aprobadas, 7 pruebas funcionales Playwright en escritorio, móvil y cloud, y 20 capturas de pantalla. Los defectos encontrados fueron corregidos y cubiertos con pruebas de regresión, dejando identificadas las recomendaciones de seguridad y el redespliegue pendiente en Render.

---

## 7. Anexo de figuras (evidencias visuales)

Las siguientes figuras están incrustadas con rutas relativas a este documento (`docs/qa/evidence/screenshots/`). Al visualizar el documento en GitHub o en un visor de Markdown que respete rutas relativas, las imágenes se muestran directamente.

### Figura 1. Pantalla de inicio de sesión (escritorio)

![Figura 1. Pantalla de inicio de sesión de IPS Alma Vida](qa/evidence/screenshots/01-login-desktop.png)

### Figura 2. Error de credenciales en el login

![Figura 2. Mensaje de error con credenciales incorrectas](qa/evidence/screenshots/02-login-error-credenciales-desktop.png)

### Figura 3. Dashboard principal

![Figura 3. Dashboard con contadores y gráficas](qa/evidence/screenshots/03-dashboard-desktop.png)

### Figura 4. Módulo de Empresas

![Figura 4. Listado de empresas](qa/evidence/screenshots/04-empresas-listado-desktop.png)

### Figura 5. Módulo de Pacientes

![Figura 5. Listado de pacientes](qa/evidence/screenshots/05-pacientes-listado-desktop.png)

### Figura 6. Módulo de Citas

![Figura 6. Listado de citas](qa/evidence/screenshots/06-citas-listado-desktop.png)

### Figura 7. Calendario de citas

![Figura 7. Vista de calendario de citas](qa/evidence/screenshots/07-calendario-desktop.png)

### Figura 8. Validación del formulario de empresa

![Figura 8. Validación de campos obligatorios en el formulario de empresa](qa/evidence/screenshots/08-empresa-validacion-formulario.png)

### Figura 9. Empresa creada desde la interfaz

![Figura 9. Empresa creada y mostrada en el listado](qa/evidence/screenshots/09-empresa-creada-desktop.png)

### Figura 10. Empresa eliminada

![Figura 10. Listado de empresas después de eliminar la empresa de prueba](qa/evidence/screenshots/10-empresa-eliminada-desktop.png)

### Figura 11. Validación del formulario de paciente

![Figura 11. Validación de campos obligatorios y documento en el formulario de paciente](qa/evidence/screenshots/11-paciente-validacion-formulario.png)

### Figura 12. Paciente creado desde la interfaz

![Figura 12. Paciente creado y mostrado en el listado](qa/evidence/screenshots/12-paciente-creado-desktop.png)

### Figura 13. Redirección al login después del cierre de sesión

![Figura 13. Redirección al login tras cerrar sesión](qa/evidence/screenshots/13-logout-redirige-login-desktop.png)

### Figura 14. Login en viewport móvil

![Figura 14. Pantalla de login en viewport móvil](qa/evidence/screenshots/14-login-movil.png)

### Figura 15. Dashboard en viewport móvil

![Figura 15. Dashboard adaptable en viewport móvil](qa/evidence/screenshots/15-dashboard-movil.png)

### Figura 16. Menú offcanvas en móvil

![Figura 16. Menú de navegación offcanvas en móvil](qa/evidence/screenshots/16-menu-offcanvas-movil.png)

### Figura 17. Módulo de Empresas en móvil

![Figura 17. Listado de empresas en viewport móvil](qa/evidence/screenshots/17-empresas-movil.png)

### Figura 18. Login del despliegue público en Render

![Figura 18. Pantalla de login del entorno cloud Render](qa/evidence/screenshots/18-cloud-render-login.png)

### Figura 19. Reporte de ejecución Newman local

![Figura 19. Reporte HTML de la ejecución Newman local](qa/evidence/screenshots/19-postman-report-local.png)

### Figura 20. Reporte de ejecución Newman cloud

![Figura 20. Reporte HTML de la ejecución Newman cloud](qa/evidence/screenshots/20-postman-report-cloud.png)
