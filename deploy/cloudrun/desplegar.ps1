<#
.SYNOPSIS
  Construye la imagen con Cloud Build, la publica en Cloud Run y comprueba que responde.
.EXAMPLE
  .\deploy\cloudrun\desplegar.ps1 -ProjectId ips-almavida-haom
#>
param(
    [Parameter(Mandatory = $true)][string]$ProjectId,
    [string]$Region = 'us-east1'
)
. "$PSScriptRoot\comun.ps1"

function Get-VersionSecreto([string]$Nombre) {
    $version = Get-Nombres secrets versions list $Nombre --project $ProjectId --filter 'state=ENABLED' `
        --sort-by '~createTime' --limit 1 --format 'value(name)'
    if (-not $version) { throw "El secreto $Nombre no existe. Ejecute primero configurar.ps1" }
    return $version
}

# Devuelve el código HTTP sin interrumpir el script ante un 4xx o 5xx.
function Get-Estado([string]$Url, [string]$Metodo = 'GET', [string]$Cuerpo) {
    $parametros = @{ Uri = $Url; Method = $Metodo; UseBasicParsing = $true; Headers = @{ Accept = 'application/json' }; TimeoutSec = 90 }
    if ($Cuerpo) { $parametros.Body = $Cuerpo; $parametros.ContentType = 'application/json' }
    try { return [int](Invoke-WebRequest @parametros -ErrorAction Stop).StatusCode }
    catch {
        if ($_.Exception.PSObject.Properties['Response'] -and $_.Exception.Response) { return [int]$_.Exception.Response.StatusCode }
        return 0
    }
}

$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$appKey = Get-VersionSecreto $SecretoAppKey
$mongo = Get-VersionSecreto $SecretoMongo

Invoke-Gcloud run deploy $Servicio --project $ProjectId --region $Region --source $raiz `
    --service-account "$CuentaServicio@$ProjectId.iam.gserviceaccount.com" `
    --env-vars-file (Join-Path $PSScriptRoot 'env.yaml') `
    --set-secrets "APP_KEY=${SecretoAppKey}:$appKey,MONGODB_URI=${SecretoMongo}:$mongo" `
    --allow-unauthenticated --memory 512Mi --cpu 1 --concurrency 20 --min-instances 0 --max-instances 2 `
    --cpu-throttling --quiet

$url = "$(Invoke-Gcloud run services describe $Servicio --project $ProjectId --region $Region --format 'value(status.url)')"

Write-Host "`nComprobando $url ..." -ForegroundColor Cyan
$pruebas = @(
    @{ Nombre = 'Interfaz React'; Esperado = 200; Real = (Get-Estado "$url/") },
    @{ Nombre = 'API protegida sin token'; Esperado = 401; Real = (Get-Estado "$url/api/empresas") },
    # Credenciales inexistentes: un 401 demuestra que la API consultó Atlas; un 500, que no pudo.
    @{ Nombre = 'Conexión de la API con Atlas'; Esperado = 401; Real = (Get-Estado "$url/api/login" 'POST' '{"email":"nadie@example.com","password":"x"}') }
)
$fallos = 0
foreach ($prueba in $pruebas) {
    $correcto = $prueba.Real -eq $prueba.Esperado
    if (-not $correcto) { $fallos++ }
    $marca = if ($correcto) { 'OK   ' } else { 'FALLA' }
    Write-Host "$marca $($prueba.Nombre): HTTP $($prueba.Real) (esperado $($prueba.Esperado))"
}
if ($fallos) {
    Write-Warning "Revise los registros: gcloud run services logs read $Servicio --project $ProjectId --region $Region --limit 50"
    exit 1
}
Write-Host "`nAplicación publicada en $url" -ForegroundColor Green
