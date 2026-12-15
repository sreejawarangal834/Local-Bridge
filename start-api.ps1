# Local Bridge — start the API server
# Kills any process already on port 4000, then starts the backend.

$port = 4000
$owners = (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue).OwningProcess | Select-Object -Unique
if ($owners) {
    Write-Host "Stopping existing process(es) on port $port`: $($owners -join ', ')" -ForegroundColor Yellow
    $owners | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
    Start-Sleep 1
}

Write-Host "Starting Local Bridge API on http://localhost:$port ..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\backend"
node dist\main.js
