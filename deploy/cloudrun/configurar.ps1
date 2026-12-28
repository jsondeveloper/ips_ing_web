<#
.SYNOPSIS
  Crea y configura el proyecto de Google Cloud para IPS Alma Vida. Se puede repetir sin duplicar nada.
.EXAMPLE
  .\deploy\cloudrun\configurar.ps1 -ProjectId ips-almavida-haom
#>
param(
    [Parameter(Mandatory = $true)][string]$ProjectId,
    [string]$Region = 'us-east1',
    [string]$BillingAccount,
    [switch]$SinPresupuesto,
    [switch]$ActualizarUri
)
. "$PSScriptRoot\comun.ps1"

function Write-Paso([string]$Texto) { Write-Host "`n==> $Texto" -ForegroundColor Cyan }

# Lee la URI de Atlas sin mostrarla. Enter reutiliza la del archivo .env local.
function Read-MongoUri {
    $local = $null
    $envFile = Join-Path $PSScriptRoot '..\..\.env'
    if (Test-Path $envFile) {
        $linea = Get-Content $envFile | Where-Object { $_ -match '^\s*MONGODB_URI\s*=' } | Select-Object -First 1
        if ($linea) { $local = ($linea -split '=', 2)[1].Trim().Trim('"', "'") }
    }
    $segura = Read-Host 'URI de MongoDB Atlas para Cloud Run (Enter = usar la de .env)' -AsSecureString
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($segura)
    try { $uri = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr).Trim() }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
    if (-not $uri) { $uri = $local }
    if ($uri -notmatch '^mongodb(\+srv)?://') { throw 'La URI debe empezar por mongodb:// o mongodb+srv://' }
    return $uri
}

function New-AppKey {
    $bytes = New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    return 'base64:' + [Convert]::ToBase64String($bytes)
}

# El valor pasa por un archivo temporal para que no quede en el historial ni se le agreguen saltos.
function Set-Secreto([string]$Nombre, [string]$Valor, [bool]$Existe) {
    $temporal = [IO.Path]::GetTempFileName()
    try {
        [IO.File]::WriteAllText($temporal, $Valor)
        if ($Existe) {
            Invoke-Gcloud secrets versions add $Nombre --project $ProjectId --data-file $temporal
        } else {
            Invoke-Gcloud secrets create $Nombre --project $ProjectId --replication-policy automatic --data-file $temporal
        }
    } finally {
        Remove-Item $temporal -Force
    }
}

Write-Paso 'Sesión de gcloud'
$cuenta = Invoke-Gcloud auth list --filter 'status:ACTIVE' --format 'value(account)'
if (-not $cuenta) { throw 'No hay sesión. Ejecute primero: gcloud auth login' }
Write-Host "Cuenta activa: $cuenta"

Write-Paso "Proyecto $ProjectId"
$proyectos = @(Invoke-Gcloud projects list --format 'value(projectId)')
if ($proyectos -notcontains $ProjectId) {
    Invoke-Gcloud projects create $ProjectId --name 'IPS Alma Vida'
}

Write-Paso 'Facturación (obligatoria incluso para la capa gratuita)'
$facturando = Invoke-Gcloud billing projects describe $ProjectId --format 'value(billingEnabled)'
if ("$facturando" -ne 'True') {
    if (-not $BillingAccount) {
        Invoke-Gcloud billing accounts list --filter 'open=true'
        $BillingAccount = Read-Host 'ACCOUNT_ID de la cuenta de facturación'
    }
    Invoke-Gcloud billing projects link $ProjectId --billing-account $BillingAccount
} else {
    $BillingAccount = ("$(Invoke-Gcloud billing projects describe $ProjectId --format 'value(billingAccountName)')" -split '/')[-1]
}

Write-Paso 'APIs necesarias (puede tardar un par de minutos)'
Invoke-Gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com billingbudgets.googleapis.com --project $ProjectId

if (-not $SinPresupuesto) {
    Write-Paso 'Alerta de presupuesto (avisa por correo; no detiene el gasto)'
    try {
        $nombrePresupuesto = "alerta-$ProjectId"
        $existentes = @(Invoke-Gcloud billing budgets list --billing-account $BillingAccount --format 'value(displayName)' --billing-project $ProjectId)
        if ($existentes -notcontains $nombrePresupuesto) {
            $moneda = "$(Invoke-Gcloud billing accounts describe $BillingAccount --format 'value(currencyCode)')"
            $monto = if ($moneda -eq 'COP') { '4000' } else { '1' }
            Invoke-Gcloud billing budgets create --billing-account $BillingAccount --billing-project $ProjectId `
                --display-name $nombrePresupuesto --budget-amount "$monto$moneda" --filter-projects "projects/$ProjectId" `
                --threshold-rule 'percent=0.5' --threshold-rule 'percent=1.0'
        }
    } catch {
        Write-Warning "No se pudo crear la alerta. Créela en la consola: Facturación > Presupuestos y alertas. $_"
    }
}

Write-Paso 'Repositorio de imágenes con limpieza automática'
$repositorios = @(Get-Nombres artifacts repositories list --project $ProjectId --location $Region --format 'value(name)')
if ($repositorios -notcontains $RepositorioImagenes) {
    Invoke-Gcloud artifacts repositories create $RepositorioImagenes --project $ProjectId --location $Region --repository-format docker
}
Invoke-Gcloud artifacts repositories set-cleanup-policies $RepositorioImagenes --project $ProjectId --location $Region `
    --policy (Join-Path $PSScriptRoot 'limpieza-imagenes.json') --no-dry-run

Write-Paso 'Cuenta de servicio con la que se ejecuta la aplicación'
$correo = "$CuentaServicio@$ProjectId.iam.gserviceaccount.com"
$cuentas = @(Invoke-Gcloud iam service-accounts list --project $ProjectId --format 'value(email)')
if ($cuentas -notcontains $correo) {
    Invoke-Gcloud iam service-accounts create $CuentaServicio --project $ProjectId --display-name 'IPS Alma Vida (Cloud Run)'
}

Write-Paso 'Secretos'
$secretos = @(Get-Nombres secrets list --project $ProjectId --format 'value(name)')
if ($secretos -notcontains $SecretoAppKey) {
    Set-Secreto $SecretoAppKey (New-AppKey) $false
}
if ($secretos -notcontains $SecretoMongo) {
    Set-Secreto $SecretoMongo (Read-MongoUri) $false
} elseif ($ActualizarUri) {
    Set-Secreto $SecretoMongo (Read-MongoUri) $true
}
# La aplicación solo puede leer estos dos secretos.
foreach ($secreto in $SecretoAppKey, $SecretoMongo) {
    Invoke-ConReintento {
        Invoke-Gcloud secrets add-iam-policy-binding $secreto --project $ProjectId `
            --member "serviceAccount:$correo" --role roles/secretmanager.secretAccessor --format none
    }
}

Write-Paso 'Permiso de construcción para Cloud Build'
$numero = Invoke-Gcloud projects describe $ProjectId --format 'value(projectNumber)'
Invoke-ConReintento {
    Invoke-Gcloud projects add-iam-policy-binding $ProjectId `
        --member "serviceAccount:$numero-compute@developer.gserviceaccount.com" `
        --role roles/run.builder --condition None --format none
}

Write-Host "`nProyecto listo." -ForegroundColor Green
Write-Host "1. En Atlas > Network Access autorice 0.0.0.0/0 (lea la advertencia en docs/CLOUD_RUN.md)."
Write-Host "2. Despliegue: .\deploy\cloudrun\desplegar.ps1 -ProjectId $ProjectId -Region $Region"
