# Kuroji API Setup Script for Windows PowerShell

Write-Host "🚀 Setting up Kuroji API for local testing..." -ForegroundColor Cyan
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

# Check if kuroji-api already exists
if (Test-Path "kuroji-api") {
    Write-Host "⚠️  kuroji-api directory already exists" -ForegroundColor Yellow
    Write-Host "Updating repository..."
    Set-Location kuroji-api
    git pull
    Write-Host "Installing dependencies..."
    if (Test-Path "package.json") {
        npm install
    } elseif (Test-Path "bun.lockb") {
        bun install
    }
    Write-Host ""
    Write-Host "✅ Setup complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "To start Kuroji API, run:"
    Write-Host "  cd services\kuroji-api"
    Write-Host "  npm start"
    exit 0
}

# Clone repository
Write-Host "📥 Cloning Kuroji API repository..." -ForegroundColor Cyan
$cloneOutput = git clone https://github.com/daffineq/kuroji-api.git kuroji-api 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to clone repository" -ForegroundColor Red
    Write-Host "Error: $cloneOutput" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "kuroji-api")) {
    Write-Host "❌ Error: Failed to clone repository" -ForegroundColor Red
    exit 1
}

Set-Location kuroji-api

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
        Write-Host "⚠️  Please edit .env file and set PORT=3002" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "📝 .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start Kuroji API, run:"
Write-Host "  cd services\kuroji-api"
if ($useBun) {
    Write-Host "  bun start:dev"
} else {
    Write-Host "  npm start"
}
Write-Host ""
Write-Host "The API will be available at http://localhost:3002"

