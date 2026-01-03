# Seanime Setup Script for Windows PowerShell

Write-Host "🚀 Setting up Seanime for local testing..." -ForegroundColor Cyan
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

# Check if seanime already exists
if (Test-Path "seanime") {
    Write-Host "⚠️  seanime directory already exists" -ForegroundColor Yellow
    Write-Host "Updating repository..."
    Set-Location seanime
    git pull
    Write-Host "Installing dependencies..."
    if (Test-Path "package.json") {
        npm install
    } elseif (Test-Path "Cargo.toml") {
        Write-Host "⚠️  Seanime is a Rust project. Please build it manually:" -ForegroundColor Yellow
        Write-Host "  cargo build --release"
    }
    Write-Host ""
    Write-Host "✅ Setup complete!" -ForegroundColor Green
    exit 0
}

# Clone repository
Write-Host "📥 Cloning Seanime repository..." -ForegroundColor Cyan
$cloneOutput = git clone https://github.com/rahimkhan/seanime.git seanime 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to clone repository" -ForegroundColor Red
    Write-Host "Error: $cloneOutput" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "seanime")) {
    Write-Host "❌ Error: Failed to clone repository" -ForegroundColor Red
    exit 1
}

Set-Location seanime

# Check project type
if (Test-Path "Cargo.toml") {
    Write-Host ""
    Write-Host "📦 Seanime is a Rust project" -ForegroundColor Cyan
    Write-Host "⚠️  You need Rust installed to build Seanime" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To build and run Seanime:"
    Write-Host "  1. Install Rust: https://rustup.rs/"
    Write-Host "  2. Build: cargo build --release"
    Write-Host "  3. Run: cargo run --release"
    Write-Host ""
    Write-Host "Or use the pre-built binaries from releases:"
    Write-Host "  https://github.com/rahimkhan/seanime/releases"
} elseif (Test-Path "package.json") {
    Write-Host ""
    Write-Host "📦 Installing dependencies with npm..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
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

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Seanime will run on http://localhost:43211 by default"
Write-Host "See documentation: https://seanime.rahim.app/docs"

