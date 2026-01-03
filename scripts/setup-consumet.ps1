# Consumet API Setup Script for Windows PowerShell

Write-Host "🚀 Setting up Consumet API for local testing..." -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: This script should be run from the project root" -ForegroundColor Red
    exit 1
}

# Navigate to parent directory
Set-Location ..

# Check if consumet-api already exists
if (Test-Path "consumet-api") {
    Write-Host "⚠️  consumet-api directory already exists" -ForegroundColor Yellow
    $response = Read-Host "Do you want to remove it and start fresh? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
        Write-Host "Removing existing directory..."
        Remove-Item -Recurse -Force consumet-api
    } else {
        Write-Host "Using existing directory..."
        Set-Location consumet-api
        Write-Host "Updating repository..."
        git pull
        Write-Host "Installing dependencies..."
        npm install
        Write-Host ""
        Write-Host "✅ Setup complete!" -ForegroundColor Green
        Write-Host ""
        Write-Host "To start Consumet API, run:"
        Write-Host "  cd ..\consumet-api"
        Write-Host "  npm start"
        exit 0
    }
}

# Clone repository
Write-Host "📥 Cloning Consumet repository..." -ForegroundColor Cyan
$cloneSuccess = $false
$cloneOutput = git clone https://github.com/consumet/api.consumet.org.git consumet-api 2>&1
if ($LASTEXITCODE -eq 0) {
    $cloneSuccess = $true
}

if (-not $cloneSuccess) {
    Write-Host "⚠️  First clone failed, trying alternative repository..." -ForegroundColor Yellow
    $cloneOutput2 = git clone https://github.com/consumet/consumet.git consumet-api 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Both clone attempts failed" -ForegroundColor Red
        Write-Host "Error: $cloneOutput2" -ForegroundColor Red
        exit 1
    }
}

if (-not (Test-Path "consumet-api")) {
    Write-Host "❌ Error: Failed to clone repository" -ForegroundColor Red
    exit 1
}

Set-Location consumet-api

# Install dependencies
Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Check for .env file
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Write-Host ""
        Write-Host "📝 Creating .env file from example..." -ForegroundColor Cyan
        Copy-Item .env.example .env
    }
} else {
    Write-Host ""
    Write-Host "📝 .env file already exists" -ForegroundColor Green
}

# Build
Write-Host ""
Write-Host "🔨 Building application..." -ForegroundColor Cyan
$buildOutput = npm run build 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Build failed, but this might be okay if it's a dev-only setup" -ForegroundColor Yellow
    Write-Host "You can try running 'npm start' or 'npm run dev' instead" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start Consumet API, run:"
Write-Host "  cd ..\consumet-api"
Write-Host "  npm start"
Write-Host ""
Write-Host "⚠️  Note: If port 3000 is already in use (by Vite), you may need to:"
Write-Host "   1. Change Consumet's port in .env file (PORT=3001)"
Write-Host "   2. Or stop Vite dev server temporarily"
Write-Host ""
Write-Host "The API will be available at http://localhost:3000"
