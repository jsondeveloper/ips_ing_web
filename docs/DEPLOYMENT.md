# Despliegue local con MongoDB Atlas

La aplicación (interfaz React y API Laravel) se ejecuta en Docker Desktop en tu computador. MongoDB Atlas aloja únicamente la base de datos; no se despliegan la aplicación ni otros servicios en AWS o en otra nube.

```text
Navegador -> Docker Desktop (Apache/PHP + Laravel) -> MongoDB Atlas
             http://localhost:8080                 (solo base de datos)
```

La aplicación escucha solo en `127.0.0.1`, por lo que no queda publicada en Internet ni en la red local.

## 1. Requisitos en Windows

Instala Docker Desktop y utiliza el motor WSL 2. En PowerShell, comprueba que Docker está disponible:

```powershell
docker --version
docker compose version
docker info
```

No necesitas instalar PHP, Composer, Node.js ni MongoDB en Windows para ejecutar la aplicación con Docker.

## 2. Preparar MongoDB Atlas

1. Crea una cuenta en MongoDB Atlas y un cluster gratuito (Free). Revisa los límites vigentes del plan.
2. En **Database Access**, crea un usuario de base de datos con rol `readWrite` para `ips_almavida`. No uses las credenciales de tu cuenta de Atlas.
3. En **Network Access**, agrega tu IP pública actual. Docker se conecta a Atlas usando la conexión a Internet del computador. No autorices todas las IP (`0.0.0.0/0`).
4. En **Connect > Drivers**, copia la URI de conexión y reemplaza el usuario, contraseña y host por los del cluster.
5. Si la contraseña contiene caracteres reservados en una URI, como `@`, `:`, `/` o `#`, codifícalos para URL. No compartas la URI ni la guardes en Git.

Atlas es un servicio externo y puede cambiar los límites o condiciones de su nivel gratuito. La aplicación no se aloja en Atlas ni en AWS.

## 3. Configurar e iniciar la aplicación

Desde PowerShell, en la raíz del repositorio:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edita `.env` y sustituye los valores de ejemplo por los datos de Atlas:

```dotenv
LARAVEL_APP_KEY=base64:REEMPLAZAR
MONGODB_URI=mongodb+srv://USUARIO:CONTRASENA_CODIFICADA@HOST_DEL_CLUSTER/ips_almavida?retryWrites=true&w=majority
MONGODB_DATABASE=ips_almavida
```

Genera una clave para Laravel:

```powershell
docker run --rm php:8.4-cli php -r "echo 'base64:' . base64_encode(random_bytes(32)) . PHP_EOL;"
```

Copia el resultado en `LARAVEL_APP_KEY` dentro de `.env`. Luego construye e inicia la aplicación:

```powershell
docker compose up --build -d
docker compose ps
```

Deben aparecer los servicios `web` y `mongo-test` (solo para pruebas); los datos de la aplicación están en Atlas. Abre `http://localhost:8080`, crea una cuenta e inicia sesión. Al arrancar, el contenedor inicializa los índices y carga datos ficticios de demostración en Atlas. El seeder es idempotente y no borra los datos existentes.

## 4. Operación local

Ver los registros:

```powershell
docker compose logs --tail=100 web
```

Volver a cargar los datos de demostración:

```powershell
docker compose exec web php backend/artisan db:seed
```

Ejecutar las pruebas:

```powershell
docker compose exec web sh -c "cd backend && php artisan test"
```

Las pruebas no se conectan a Atlas: usan el servicio `mongo-test` de Docker Compose, un MongoDB desechable en memoria que no publica puertos. En él limpian la base `ips_almavida_testing` antes de cada prueba. La variable `MONGODB_TEST_URI` define ese servidor; nunca la apuntes a datos que quieras conservar.

Actualizar la aplicación después de cambios en el código:

```powershell
docker compose up --build -d
```

Apagar la aplicación sin afectar los datos de Atlas:

```powershell
docker compose down
```

## 5. Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| `No suitable servers found` o timeout | Que Atlas esté activo, que el computador tenga acceso a Internet y que la IP pública actual esté en **Network Access**. |
| `TLS handshake failed: ... tlsv1 alert internal error` | La causa habitual es que la IP pública actual no está autorizada: agrégala en **Network Access** (**Add Current IP Address**). |
| `Authentication failed` | Usuario y contraseña de **Database Access**; codifica para URL los caracteres reservados de la contraseña. |
| La aplicación inicia pero no muestra datos | Revisar `MONGODB_URI`, `MONGODB_DATABASE` y `docker compose logs --tail=100 web`. |
| `Class "MongoDB\\Client" not found` | Reconstruir la imagen con `docker compose up --build -d`. |
| Error de índice único | Revisar documentos con el mismo correo, NIT o número de documento antes de reintentar. |

No publiques `.env`, contraseñas ni la URI de Atlas. Usa únicamente datos ficticios en esta instancia de demostración.

## Referencias

- [MongoDB Laravel Integration](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/)
- [Crear un deployment gratuito de Atlas](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/get-started/)
- [Límites de Atlas Free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/)
- [Lista de acceso de red de Atlas](https://www.mongodb.com/docs/atlas/security/add-ip-address-to-list/)
- [Instalación de Docker Desktop en Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
