# Despliegue en Google Cloud Run

La aplicación completa (interfaz React y API Laravel) se ejecuta en un solo contenedor en **Cloud Run**. La base de datos sigue en **MongoDB Atlas**. Cubre la Actividad 4 del ACA (componente desplegado en capa gratuita).

## 1. Arquitectura

```text
Navegador --HTTPS--> Cloud Run (servicio ips-almavida: Apache + PHP)
                       |-- /        interfaz React compilada
                       |-- /api     API Laravel + Sanctum
                       |
                       +--TLS--> MongoDB Atlas (M0)

gcloud run deploy --source .  -->  Cloud Build  -->  Artifact Registry  -->  Cloud Run
Secret Manager (APP_KEY, MONGODB_URI)  -->  Cloud Run
```

| Recurso | Nombre | Para qué |
|---|---|---|
| Servicio de Cloud Run | `ips-almavida` | Ejecuta el contenedor |
| Cuenta de servicio | `ips-almavida-run` | Identidad de la aplicación; solo puede leer sus dos secretos |
| Secretos | `ips-app-key`, `ips-mongodb-uri` | Claves fuera del código y de la imagen |
| Repositorio de imágenes | `cloud-run-source-deploy` | Conserva las 2 imágenes más recientes |

## 2. Capa gratuita y costos

Cloud Run escala a cero: sin visitas no hay cómputo. Límites mensuales por cuenta de facturación (verificados en diciembre de 2026; confírmelos antes de entregar):

| Servicio | Incluido sin costo |
|---|---|
| Cloud Run (cobro por petición) | 2 millones de peticiones, 180.000 vCPU-segundos, 360.000 GiB-segundos |
| Cloud Build | 2.500 minutos de construcción (máquina e2-standard-2) |
| Artifact Registry | 0,5 GB |
| Secret Manager | 6 versiones activas y 10.000 accesos |
| Transferencia a internet | 1 GiB desde Norteamérica; el tráfico hacia otros destinos puede cobrarse |

Referencias: [precios de Cloud Run](https://cloud.google.com/run/pricing) y [capa gratuita de Google Cloud](https://docs.cloud.google.com/free/docs/free-cloud-features).

**"Gratuito" no significa bloqueado:** Google exige una cuenta de facturación y cobra lo que exceda los límites. La alerta de presupuesto avisa, pero **no detiene** el gasto. El script limita el servicio a 2 instancias de 512 MiB.

## 3. Requisitos (una sola vez)

1. Cuenta de Google con una [cuenta de facturación](https://console.cloud.google.com/billing) activa (requiere tarjeta).
2. Google Cloud CLI. En PowerShell:

   ```powershell
   (New-Object Net.WebClient).DownloadFile("https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe", "$env:Temp\GoogleCloudSDKInstaller.exe")
   & $env:Temp\GoogleCloudSDKInstaller.exe
   ```

3. Abra una terminal **nueva** e inicie sesión: `gcloud auth login`.

No necesita Docker local para desplegar: la imagen la construye Cloud Build.

## 4. Preparar MongoDB Atlas

1. En **Database Access**, cree un usuario solo para Cloud Run, con rol `readWrite` sobre `ips_almavida` y una contraseña larga y aleatoria.
2. En **Network Access**, agregue `0.0.0.0/0`.

> **Advertencia:** Cloud Run sale a internet con direcciones IP variables, por eso hay que permitir cualquier origen. La protección queda en la contraseña. La alternativa, una IP fija con VPC y Cloud NAT, [tiene costo](https://docs.cloud.google.com/run/docs/configuring/static-outbound-ip). Retire la regla cuando termine la evaluación.

El registro de cuentas es público: cualquiera con la URL puede crear una y ver los datos. **Use únicamente datos ficticios.**

Si usa la misma base que en local, los índices ya existen. Para una base nueva, ejecute primero `docker compose up -d` apuntando `.env` a ella (el arranque crea los índices).

## 5. Crear y configurar el proyecto

Desde la raíz del repositorio. El identificador debe ser único en todo Google Cloud (6 a 30 caracteres: minúsculas, números y guiones).

```powershell
.\deploy\cloudrun\configurar.ps1 -ProjectId ips-almavida-SU-SUFIJO
```

El script crea el proyecto, vincula la facturación, habilita las APIs, crea la alerta de presupuesto, el repositorio de imágenes, la cuenta de servicio y los secretos, y asigna los permisos. Pide la URI de Atlas sin mostrarla en pantalla y genera una `APP_KEY` nueva. Se puede repetir sin duplicar recursos.

Parámetros opcionales: `-Region` (por defecto `us-east1`; elija la más cercana a su cluster de Atlas), `-BillingAccount`, `-SinPresupuesto`, `-ActualizarUri` (guarda una URI nueva).

Si PowerShell indica que la ejecución de scripts está deshabilitada:

```powershell
powershell -ExecutionPolicy Bypass -File .\deploy\cloudrun\configurar.ps1 -ProjectId ips-almavida-SU-SUFIJO
```

## 6. Desplegar

```powershell
.\deploy\cloudrun\desplegar.ps1 -ProjectId ips-almavida-SU-SUFIJO
```

Construye y publica lo que hay **en su carpeta** (según `.gcloudignore`, sin `.env`), y comprueba tres cosas: la interfaz responde, la API exige token y la API llega a Atlas. Al final muestra la URL pública. Repítalo cada vez que cambie el código. Si usó otra región, pase el mismo `-Region`.

Las variables no secretas están en `deploy/cloudrun/env.yaml`.

## 7. Verificación y evidencias

Con la cuenta de pruebas de `docs/QA_ACTIVITY5.md` registrada en la aplicación:

```powershell
cd tests/e2e
npm install
npx playwright install chromium
$env:QA_CLOUD_URL = "https://SU-SERVICIO.run.app"
npx playwright test --project=cloud
```

Para el informe, capture:

- [ ] Cloud Run: el servicio, su URL y las pestañas de métricas y revisiones.
- [ ] Variables y secretos del servicio (sin mostrar valores).
- [ ] Cloud Build: una construcción correcta.
- [ ] Facturación: el presupuesto y el informe de costos.
- [ ] La aplicación en la URL pública, en escritorio y móvil.
- [ ] La salida de `desplegar.ps1` y de `TC-CLOUD-01`.

## 8. Seguridad aplicada

- HTTPS lo termina Cloud Run; el contenedor no expone puertos propios.
- `APP_KEY` y la URI están en Secret Manager, con versión fija en cada despliegue.
- La cuenta de servicio solo lee esos dos secretos.
- Apache bloquea el acceso web a `backend/` y a archivos ocultos.
- `APP_DEBUG=false`; los errores van a los registros, no al navegador.
- `TRUSTED_PROXIES=*` hace que el límite de intentos de login se aplique por cliente. Úselo solo detrás de un proxy como el de Cloud Run.

## 9. Operación

```powershell
$p = "ips-almavida-SU-SUFIJO"; $r = "us-east1"
gcloud run services logs read ips-almavida --project $p --region $r --limit 50
gcloud run revisions list --service ips-almavida --project $p --region $r
gcloud run services update-traffic ips-almavida --project $p --region $r --to-revisions NOMBRE_REVISION=100   # volver atrás
gcloud run services delete ips-almavida --project $p --region $r                                               # retirar el servicio
gcloud projects delete $p                                                                                      # borrar todo
```

Tras volver atrás, el tráfico queda fijado en esa revisión; `gcloud run services update-traffic ips-almavida --project $p --region $r --to-latest` lo devuelve a la última.

## 10. Problemas frecuentes

| Síntoma | Qué revisar |
|---|---|
| `Conexión de la API con Atlas: HTTP 500` | `0.0.0.0/0` en Atlas, usuario y contraseña de la URI. Corrija la URI con `configurar.ps1 -ProjectId ... -ActualizarUri` y vuelva a desplegar. |
| `HTTP 429` en la comprobación | Límite de intentos de login: espere un minuto. |
| Falla la construcción | El enlace al registro aparece en la salida; o **Cloud Build > Historial** en la consola. |
| `PERMISSION_DENIED` justo después de configurar | Los permisos tardan en propagarse: espere unos minutos y repita. |
| La primera visita es lenta | Es el arranque desde cero instancias. Abra la URL antes de la demostración. |
