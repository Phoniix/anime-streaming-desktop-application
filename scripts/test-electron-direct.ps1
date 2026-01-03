# Test Electron directly to see errors
Write-Host "Testing Electron directly..." -ForegroundColor Cyan
Write-Host ""

# Set NODE_ENV to development
$env:NODE_ENV = "development"

Write-Host "NODE_ENV set to: $env:NODE_ENV" -ForegroundColor Gray
Write-Host "Starting Electron..." -ForegroundColor Yellow
Write-Host ""

# Run Electron and capture output
npx electron . 2>&1

Write-Host ""
Write-Host "Electron exited with code: $LASTEXITCODE" -ForegroundColor $(if ($LASTEXITCODE -eq 0) { "Green" } else { "Red" })

