# Nombres y funciones que comparten configurar.ps1 y desplegar.ps1.
Set-StrictMode -Version 2.0
# gcloud escribe su progreso en stderr; los errores se detectan con $LASTEXITCODE.
$ErrorActionPreference = 'Continue'

$Servicio = 'ips-almavida'
$CuentaServicio = 'ips-almavida-run'
$SecretoAppKey = 'ips-app-key'
$SecretoMongo = 'ips-mongodb-uri'
$RepositorioImagenes = 'cloud-run-source-deploy' # nombre que usa "gcloud run deploy --source"

# En Windows se usa gcloud.cmd para no depender de la política de ejecución de PowerShell.
$GcloudCmd = if (Get-Command gcloud.cmd -ErrorAction SilentlyContinue) { 'gcloud.cmd' } else { 'gcloud' }

function Invoke-Gcloud {
    & $GcloudCmd @args
    if ($LASTEXITCODE -ne 0) { throw "Falló el comando: gcloud $($args -join ' ')" }
}

# Devuelve los nombres cortos de una lista de recursos.
function Get-Nombres {
    @(Invoke-Gcloud @args) | ForEach-Object { ($_ -split '/')[-1] }
}

# La cuenta recién creada puede tardar unos segundos en existir para IAM.
function Invoke-ConReintento([scriptblock]$Accion) {
    foreach ($intento in 1..5) {
        try { & $Accion; return }
        catch {
            if ($intento -eq 5) { throw }
            Write-Host "Esperando a que Google Cloud propague los cambios..."
            Start-Sleep -Seconds 10
        }
    }
}
