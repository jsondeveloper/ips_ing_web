# Evidencias QA - Actividad 5 (segunda ejecución)

**Fecha de ejecución:** 28 de diciembre de 2026  
**Rama de trabajo:** `qa/evidencias-2` (creada desde `origin/main`, commit base `134e45a`)  
**Aplicación validada:** frontend React + Vite compilado, API Laravel 13 y MongoDB (local) / MongoDB Atlas + Google Cloud Run (nube).

## Resultados

| Suite | Resultado | Evidencia |
|---|---|---|
| PHPUnit (backend) | **28 tests, 357 aserciones, 0 fallos** | [`logs/phpunit.txt`](logs/phpunit.txt) |
| Vitest (frontend React) | **6 archivos, 16 tests, 0 fallos** | [`logs/frontend-vitest.txt`](logs/frontend-vitest.txt) |
| Build frontend (`npm run build`) | **Correcto** | [`logs/frontend-build.txt`](logs/frontend-build.txt) |
| Newman local (carpetas 1 a 5) | **37 peticiones, 107 aserciones, 0 fallos** | [`logs/newman-local.txt`](logs/newman-local.txt) · [`reportes/newman-local.html`](reportes/newman-local.html) |
| Newman Google Cloud Run (carpeta 6) | **4 peticiones, 11 aserciones, 0 fallos** | [`logs/newman-cloudrun.txt`](logs/newman-cloudrun.txt) · [`reportes/newman-cloudrun.html`](reportes/newman-cloudrun.html) |
| Playwright local (desktop, móvil, tablet) | **9 tests aprobados, 0 fallos** (7 escritorio, 1 móvil, 1 tablet) | [`logs/playwright-local.txt`](logs/playwright-local.txt) · [`reportes/playwright/index.html`](reportes/playwright/index.html) |
| Playwright Google Cloud Run | **1 test aprobado, 0 fallos** (`TC-CLOUD-01`) | [`logs/playwright-cloud.txt`](logs/playwright-cloud.txt) · [`reportes/playwright-cloud/index.html`](reportes/playwright-cloud/index.html) |

## Entornos ejecutados

- **Local:** `http://127.0.0.1:8080` con PHP 8.4.29 portable, `mongod` local en `127.0.0.1:27017`, base `ips_almavida` y frontend React compilado en `frontend/dist`.
- **Nube:** Google Cloud Run `https://ips-almavida-b3jte5r5va-ue.a.run.app` conectado a MongoDB Atlas.

## Capturas

La carpeta [`capturas/`](capturas/) contiene **24 capturas PNG** generadas en esta ejecución:

- Login, validación de credenciales, dashboard, empresas, pacientes, citas y calendario en escritorio.
- Validación y CRUD de empresa y paciente desde la interfaz.
- Cierre de sesión y redirección al login.
- Login, dashboard, menú offcanvas y empresas en viewport móvil.
- Dashboard y módulos en viewport tablet.
- Evidencia de horas ocupadas en citas.
- Login del despliegue público en Google Cloud Run (`18-cloud-run-login.png`).

## Observaciones de ejecución

- En la primera ejecución en frío de Vitest, `src/features/citas/CitaForm.test.jsx` superó el timeout por defecto de 5 s en esta máquina (5.1 s). La segunda ejecución completa pasó con **16/16 tests** y es la que se conserva en `logs/frontend-vitest.txt`.
- La cuenta QA `qa.aca.2026@example.com` se registró en el entorno de Google Cloud Run para ejecutar las pruebas cloud; también existe en la base local `ips_almavida`.
- La evidencia histórica de `docs/qa/evidence/` no fue modificada.
- Para ejecutar esta segunda ronda se ajustaron mínimamente los tests para aceptar rutas de evidencia por variables de entorno (`QA_SCREENSHOTS_DIR` y `QA_PLAYWRIGHT_REPORT_DIR`), se actualizó la URL cloud por defecto a Google Cloud Run, se agregó el entorno Postman `tests/postman/IPS-Alma-Vida-CloudRun.postman_environment.json` y se actualizaron las etiquetas de la carpeta cloud de la colección a Google Cloud Run.
