# IPS Alma Vida

Sistema de gestión de empresas, pacientes y citas médicas. La interfaz PHP/Bootstrap está separada en `frontend/`; la API REST Laravel 13 y Sanctum vive en `backend/`. Ambas usan MongoDB.

## Estructura

```text
frontend/                 Interfaz PHP/Bootstrap
  app/                    Vistas, autenticación, assets, controladores y modelos MongoDB
  config/                 Conexión compartida a MongoDB
  img/                    Imágenes de la interfaz
  index.php               Entrada de la interfaz
backend/                  API REST Laravel 13, Sanctum, Eloquent y MongoDB
api/                      Puente /api a Laravel que reenvía el bearer Authorization
index.php                 Entrada de compatibilidad que carga frontend/index.php
```

La raíz conserva `index.php` como entrada pública para mantener `http://localhost:8080`; la interfaz real queda en `frontend/` y Laravel permanece en `backend/`.

## Ejecución local con Docker y MongoDB Atlas

La aplicación se ejecuta en Docker Desktop en tu computador. MongoDB Atlas aloja únicamente la base de datos; no se despliega la aplicación en AWS ni en otro servidor en la nube.

1. Crea un cluster gratuito en MongoDB Atlas, un usuario de base de datos y autoriza la IP pública desde la que te conectas. No permitas todas las IP (`0.0.0.0/0`).
2. Si todavía no tienes `.env`, créalo copiando `.env.example`. Reemplaza `MONGODB_URI` por la URI de tu cluster y codifica para URL los caracteres especiales de la contraseña.
3. Genera una clave con `docker run --rm php:8.4-cli php -r "echo 'base64:' . base64_encode(random_bytes(32)) . PHP_EOL;"` y reemplaza el valor de `LARAVEL_APP_KEY` en `.env`.
4. Desde la raíz, ejecuta `docker compose up --build -d`.
5. Abre `http://localhost:8080`, crea una cuenta e inicia sesión. Al iniciar, se cargan en Atlas los datos ficticios de demostración de forma idempotente.
6. Para apagar la aplicación: `docker compose down`. Los datos permanecen en MongoDB Atlas.

La aplicación solo acepta conexiones desde el mismo computador (`127.0.0.1`). No publiques el archivo `.env`, la URI ni las credenciales de Atlas.

## Desarrollo local

- PHP 8.4.1 o superior, la extensión MongoDB y Composer.
- Copia `backend/.env.example` a `backend/.env`, configura la URI de Atlas y `MONGODB_DATABASE`; ejecuta `composer install` y `php artisan key:generate` desde `backend`.
- Usa Apache con `mod_rewrite` y `.htaccess` habilitado para servir la interfaz y enrutar `/api` a Laravel.
- Con Docker, carga citas ficticias en cada día del mes actual y el siguiente ejecutando `docker compose exec web php backend/artisan db:seed --class=Database\Seeders\CalendarDemoSeeder --force`.
- Ejecuta las pruebas con `docker compose exec web sh -c "cd backend && php artisan test"`. La suite usa la base Atlas separada `ips_almavida_testing` y limpia sus colecciones; configura permisos `readWrite` para esa base, nunca ejecutes pruebas contra `ips_almavida`.

La API documentada y el borrador del informe están en [docs/ACA.md](docs/ACA.md); importa [tests/postman/IPS-Alma-Vida.postman_collection.json](tests/postman/IPS-Alma-Vida.postman_collection.json) para probar los endpoints. Crea una cuenta desde la interfaz, configura sus credenciales en Postman y ejecuta la petición de login para obtener un token Sanctum.

La guía paso a paso para ejecutar la aplicación localmente y usar Atlas como base de datos está en [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
