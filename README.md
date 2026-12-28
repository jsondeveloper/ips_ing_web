# IPS Alma Vida

Sistema web para gestionar empresas, pacientes y citas médicas. Incluye una interfaz React (SPA) con Bootstrap, una API REST Laravel 13 protegida con Sanctum y MongoDB Atlas como base de datos.

## Funcionalidades

- Registro, inicio y cierre de sesión.
- Dashboard y calendario de citas.
- Gestión de empresas, pacientes y citas (crear, listar y editar).
- Tipos de examen disponibles: sangre, orina, rayos X, ultrasonido y electrocardiograma.
- Interfaz adaptable a escritorio y dispositivos móviles.
- API autenticada con tokens Bearer de Sanctum.

La interfaz es una aplicación de una sola página: las rutas `/`, `/empresas`, `/pacientes`, `/citas`, `/calendario`, `/login` y `/register` las resuelve React Router, y todos los datos se obtienen de la API REST.

## Arquitectura

```text
Navegador  (React)
   |  HTTP + JSON, token Bearer
   v
Apache/PHP en Docker o Render
   |-- frontend/dist   Interfaz React compilada (archivos estáticos)
   |-- api/            Puente hacia la API Laravel
   |-- backend/        API Laravel 13, Sanctum y MongoDB Laravel (sin acceso público directo)
   |
   v
MongoDB Atlas
```

- `frontend/`: capa de presentación (React 19, Vite, React Router, React Bootstrap, Chart.js y FullCalendar). No accede a MongoDB.
- `backend/`: API Laravel, autenticación Sanctum, modelos y seeders.
- `api/`: puente público `/api` que envía las solicitudes a Laravel y conserva el encabezado `Authorization`.
- Solo la API se conecta a la base configurada con `MONGODB_URI` y `MONGODB_DATABASE`.

### Estructura del frontend

```text
frontend/src/
├── features/       Un módulo por carpeta: auth, layout, dashboard, empresas, pacientes, citas, calendario
├── shared/
│   ├── api/        Cliente HTTP, recursos REST, token e indicador de carga
│   ├── components/ Tabla, formulario, modal, barra de herramientas, alertas
│   ├── hooks/      Carga de datos, CRUD, formularios
│   └── utils/      Fechas, validaciones, búsqueda y tipos de examen
├── styles/
└── test/
```

El token se guarda en `sessionStorage`, por lo que cada pestaña nueva pide iniciar sesión.

Endpoints principales de la API:

- `POST /api/login`: valida credenciales y devuelve un token Sanctum.
- `POST /api/register`: crea una cuenta.
- `GET /api/user`: devuelve el usuario del token.
- `POST /api/logout`: revoca el token actual.
- `GET /api/citas/horas-ocupadas?fecha=AAAA-MM-DD&tipo_examen=…&excluir=<id>`: horas ya reservadas.
- `/api/empresas`, `/api/pacientes` y `/api/citas`: recursos protegidos; requieren `Authorization: Bearer <token>`.

La colección de Postman está en [`tests/postman/IPS-Alma-Vida.postman_collection.json`](tests/postman/IPS-Alma-Vida.postman_collection.json).

## Ejecución local con Docker

Requisitos: Docker Desktop con Docker Compose y una base MongoDB Atlas accesible.

1. Crea un cluster y un usuario de base de datos en Atlas. Autoriza la IP desde la que se conectará la aplicación; no uses `0.0.0.0/0` salvo que comprendas el riesgo.
2. Desde PowerShell, en la raíz del repositorio, crea el archivo local de configuración:

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

3. Configura `MONGODB_URI` y `MONGODB_DATABASE` en `.env`. Genera una clave Laravel:

   ```powershell
   docker run --rm php:8.4-cli php -r "echo 'base64:' . base64_encode(random_bytes(32)) . PHP_EOL;"
   ```

   Guarda el resultado en `LARAVEL_APP_KEY`. Docker Compose la pasa a Laravel como `APP_KEY`.

4. Construye e inicia la aplicación:

   ```powershell
   docker compose up --build -d
   docker compose ps
   ```

5. Abre `http://localhost:8080`. Si no hay sesión, la aplicación muestra `/login`; el registro está en `/register`. Al iniciar sesión, se abre el dashboard.

Al arrancar, el contenedor inicializa índices y carga datos ficticios de demostración en Atlas. El seeder es idempotente y no elimina los datos existentes. El puerto local está ligado a `127.0.0.1`, por lo que la aplicación no se publica en la red local.

Comandos útiles:

```powershell
docker compose logs --tail=100 web
docker compose down
```

La guía local detallada está en [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Despliegue en Google Cloud Run

La guía completa, con la justificación de la capa gratuita y la configuración de seguridad, está en [`docs/CLOUD_RUN.md`](docs/CLOUD_RUN.md). En resumen, con Google Cloud CLI instalado y la sesión iniciada:

```powershell
.\deploy\cloudrun\configurar.ps1 -ProjectId ips-almavida-SU-SUFIJO   # una vez
.\deploy\cloudrun\desplegar.ps1  -ProjectId ips-almavida-SU-SUFIJO   # en cada cambio
```

## Despliegue en Render

La aplicación también está desplegada como servicio Docker en Render: [ips-ing-web.onrender.com](https://ips-ing-web.onrender.com). Render construye el `Dockerfile` desde la raíz del repositorio; no utiliza las variables declaradas únicamente en `docker-compose.yml` ni lee el `.env` local.

Configura las variables secretas desde **Render → Environment**:

| Variable | Uso |
|---|---|
| `APP_KEY` | Clave de Laravel. En Render se llama `APP_KEY`; localmente Docker Compose la obtiene de `LARAVEL_APP_KEY`. |
| `DB_CONNECTION` | `mongodb`. |
| `MONGODB_URI` | URI privada de conexión a MongoDB Atlas. |
| `MONGODB_DATABASE` | Nombre de la base de datos. |
| `APP_ENV` | `production`. |
| `APP_DEBUG` | `false` en producción. |

El `Dockerfile` usa `CACHE_STORE=file` para que el limitador de solicitudes de Laravel funcione con MongoDB, y `LOG_CHANNEL=stderr` para que los errores de Laravel aparezcan en los logs de Render. Si se define `CACHE_STORE` manualmente en Render, su valor debe ser `file`. Autoriza en Atlas las direcciones de salida que Render documenta para el servicio.

Render despliega automáticamente al subir cambios a la rama configurada si **Auto-Deploy** está habilitado. Si no, inicia **Manual Deploy → Deploy latest commit** y espera a que el servicio quede `Live`.

## Desarrollo y pruebas

### Interfaz React

Requiere Node.js 20.19 o superior (o 22.12 o superior). Con la API en marcha (`docker compose up -d`):

```powershell
cd frontend
npm ci
npm run dev     # http://localhost:5173, reenvía /api a http://127.0.0.1:8080
npm test        # pruebas unitarias y de componentes (Vitest)
npm run lint
npm run build   # genera frontend/dist
```

Si la API está en otra dirección, copia `frontend/.env.example` como `frontend/.env` y cambia `VITE_API_PROXY`. Docker y Render compilan la interfaz automáticamente.

### API

Para desarrollo sin Docker se necesita PHP 8.4 o superior, la extensión de MongoDB, Composer y Apache con `mod_rewrite`. La API está en `backend/`; configura sus variables de entorno antes de ejecutar Composer y Artisan.

Ejecuta la suite desde Docker:

```powershell
docker compose exec web sh -c "cd backend && php artisan test"
```

Las pruebas no usan Atlas. Docker Compose levanta el servicio `mongo-test`, un MongoDB desechable en memoria, y la suite usa en él la base `ips_almavida_testing`, cuyas colecciones limpia antes de cada prueba. Sin Docker, inicia un MongoDB en `127.0.0.1:27017` o define `MONGODB_TEST_URI`. Nunca apuntes esa variable a una base con datos que quieras conservar.

No subas `.env`, URI, contraseñas ni claves a GitHub. El archivo `.env` local está excluido por `.gitignore`; usa Render Environment para los secretos del despliegue.

## Actividad 5 — QA y validación

La entrega de la Actividad 5 está documentada en [`docs/QA_ACTIVITY5.md`](docs/QA_ACTIVITY5.md). Incluye la colección Postman/Newman (`tests/postman/`), las pruebas automatizadas PHPUnit (`backend/tests/Feature/ApiQaTest.php`), la suite funcional Playwright para escritorio, móvil y conectividad cloud (`tests/e2e/`) y las evidencias de ejecución en `docs/qa/evidence/`.
