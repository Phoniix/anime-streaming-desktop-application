# Test script to isolate dev:electron issues
Write-Host "Testing dev:electron components..." -ForegroundColor Cyan
Write-Host ""

# Test 1: TypeScript compilation
Write-Host "Test 1: TypeScript Compilation" -ForegroundColor Yellow
$tscResult = npx tsc -p tsconfig.node.json 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  TypeScript compilation successful" -ForegroundColor Green
} else {
    Write-Host "  TypeScript compilation failed" -ForegroundColor Red
    Write-Host "  Error: $tscResult" -ForegroundColor Red
    exit 1
}

# Test 2: Check if main.js exists
Write-Host ""
Write-Host "Test 2: Compiled files exist" -ForegroundColor Yellow
if (Test-Path "dist-electron\electron\main\main.js") {
    Write-Host "  main.js exists" -ForegroundColor Green
} else {
    Write-Host "  main.js not found" -ForegroundColor Red
    exit 1
}

# Test 3: Check wait-and-launch script
Write-Host ""
Write-Host "Test 3: wait-and-launch script" -ForegroundColor Yellow
if (Test-Path "scripts\wait-and-launch.cmd") {
    Write-Host "  Script exists" -ForegroundColor Green
    Write-Host "  Content:" -ForegroundColor Gray
    Get-Content "scripts\wait-and-launch.cmd" | ForEach-Object { Write-Host "    $_" -ForegroundColor Gray }
} else {
    Write-Host "  Script not found" -ForegroundColor Red
    exit 1
}

# Test 4: Test wait-on (with timeout to not hang)
Write-Host ""
Write-Host "Test 4: wait-on command with 5 second timeout" -ForegroundColor Yellow
Write-Host "  Note: This will fail if Vite is not running, which is expected" -ForegroundColor Gray
$waitResult = npx wait-on http://localhost:3000 --timeout 5000 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  wait-on works - Vite is running" -ForegroundColor Green
} else {
    Write-Host "  wait-on failed - Vite not running (this is expected)" -ForegroundColor Yellow
}

# Test 5: Test Electron directly
Write-Host ""
Write-Host "Test 5: Electron command" -ForegroundColor Yellow
Write-Host "  Testing: npx electron ." -ForegroundColor Gray
$electronTest = npx electron . --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Electron is available" -ForegroundColor Green
    Write-Host "  Version output received" -ForegroundColor Gray
} else {
    Write-Host "  Electron test failed" -ForegroundColor Red
    Write-Host "  Error: $electronTest" -ForegroundColor Red
}

# Test 6: Test concurrently
Write-Host ""
Write-Host "Test 6: concurrently package" -ForegroundColor Yellow
$concurrentlyTest = npx concurrently --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  concurrently is available" -ForegroundColor Green
    Write-Host "  Version: $concurrentlyTest" -ForegroundColor Gray
} else {
    Write-Host "  concurrently not found" -ForegroundColor Red
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "If all tests passed, the issue might be:" -ForegroundColor Yellow
Write-Host "  1. concurrently not running commands properly" -ForegroundColor Gray
Write-Host "  2. wait-and-launch.cmd not executing correctly" -ForegroundColor Gray
Write-Host "  3. Path issues in the script" -ForegroundColor Gray
Write-Host ""
Write-Host "Next: Try running npm run dev:electron and watch for errors" -ForegroundColor Green
