# Local Bridge — start the frontend dev server
# Kills any process already on port 3000, then starts Next.js.

$port = 3000
$owners = (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue).OwningProcess | Select-Object -Unique
if ($owners) {
    Write-Host "Stopping existing process(es) on port $port`: $($owners -join ', ')" -ForegroundColor Yellow
    $owners | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
    Start-Sleep 1
}

Write-Host "Starting Local Bridge frontend on http://localhost:$port ..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\frontend"
npx next dev
