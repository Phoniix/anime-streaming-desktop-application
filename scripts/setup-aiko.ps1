# Aiko Setup Script for Windows PowerShell

Write-Host "🚀 Setting up Aiko for local testing..." -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: This script should be run from the project root" -ForegroundColor Red
    exit 1
}

# Create services directory if it doesn't exist
$projectRoot = Split-Path -Parent $PSScriptRoot
$servicesDir = Join-Path $projectRoot "services"
if (-not (Test-Path $servicesDir)) {
    Write-Host "📁 Creating services directory..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Path $servicesDir | Out-Null
}

Set-Location $servicesDir

# Check if aiko already exists
if (Test-Path "aiko") {
    Write-Host "⚠️  aiko directory already exists" -ForegroundColor Yellow
    Write-Host "Updating repository..."
    Set-Location aiko
    git pull
    Write-Host "Installing dependencies..."
    if (Test-Path "package.json") {
        npm install
    } elseif (Test-Path "bun.lockb") {
        bun install
    }
    Write-Host ""
    Write-Host "✅ Setup complete!" -ForegroundColor Green
    exit 0
}

# Aiko is a desktop application, not a simple API service
Write-Host "⚠️  Aiko Setup Information" -ForegroundColor Yellow
Write-Host ""
Write-Host "Aiko is a desktop application (Anime Companion) that includes a self-hosted API." -ForegroundColor Cyan
Write-Host "It is not available as a simple repository to clone." -ForegroundColor Cyan
Write-Host ""
Write-Host "To use Aiko:" -ForegroundColor Yellow
Write-Host "  1. Download Aiko from: https://aiko.dubsky.dev" -ForegroundColor White
Write-Host "  2. Install it on your system" -ForegroundColor White
Write-Host "  3. Aiko runs as a desktop app with an embedded API server" -ForegroundColor White
Write-Host ""
Write-Host "Alternatively, if you have Aiko installed and want to test its API:" -ForegroundColor Yellow
Write-Host "  - Aiko's API typically runs on port 3004" -ForegroundColor White
Write-Host "  - The manager will check if Aiko is running on that port" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  Skipping Aiko setup (desktop app, not a cloneable service)" -ForegroundColor Yellow
Write-Host ""
Write-Host "To test Aiko's API, ensure Aiko desktop app is installed and running." -ForegroundColor Cyan
exit 0

if (-not (Test-Path "aiko")) {
    Write-Host "❌ Error: Failed to clone repository" -ForegroundColor Red
    exit 1
}

Set-Location aiko

# Check for package manager
$useBun = $false
if (Test-Path "bun.lockb") {
    $useBun = $true
    Write-Host ""
    Write-Host "📦 Installing dependencies with Bun..." -ForegroundColor Cyan
    bun install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
} elseif (Test-Path "package.json") {
    Write-Host ""
    Write-Host "📦 Installing dependencies with npm..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "⚠️  No package.json or bun.lockb found" -ForegroundColor Yellow
}

# Check for .env file
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Write-Host ""
        Write-Host "📝 Creating .env file from example..." -ForegroundColor Cyan
        Copy-Item .env.example .env
        Write-Host "⚠️  Please edit .env file and set PORT=3004" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "📝 .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start Aiko, run:"
Write-Host "  cd services\aiko"
if ($useBun) {
    Write-Host "  bun start:dev"
} else {
    Write-Host "  npm start"
}
Write-Host ""
Write-Host "The API will be available at http://localhost:3004"

