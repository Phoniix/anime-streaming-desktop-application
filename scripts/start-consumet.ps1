# Quick script to start Consumet API
# Run this from the project root

Write-Host "🚀 Starting Consumet API..." -ForegroundColor Cyan
Write-Host ""

Set-Location ..\consumet-api

if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: consumet-api directory not found" -ForegroundColor Red
    Write-Host "Run 'npm run setup:consumet' first" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting server on port 3001..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

npm start

