@echo off
setlocal enabledelayedexpansion

REM Ensure we're in the project root directory
cd /d "%~dp0\.."
echo [%TIME%] ========================================
echo [%TIME%] Script started
echo [%TIME%] Current directory: %CD%
echo [%TIME%] ========================================
echo [%TIME%] Waiting for Vite dev server on http://localhost:3000...
set START_WAIT=%TIME%
call npx wait-on http://localhost:3000 --timeout 30000 --verbose
set WAIT_EXIT_CODE=%ERRORLEVEL%
set END_WAIT=%TIME%
echo [%TIME%] ========================================
echo [%TIME%] wait-on completed with exit code: %WAIT_EXIT_CODE%
echo [%TIME%] ========================================
if "%WAIT_EXIT_CODE%"=="0" (
    echo [%TIME%] Vite server is ready! (Waited from %START_WAIT% to %END_WAIT%)
    goto :launch_electron
) else (
    echo [%TIME%] ERROR: wait-on failed with exit code: %WAIT_EXIT_CODE%
    echo [%TIME%] Testing if server is actually running anyway...
    powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:3000' -TimeoutSec 2 -UseBasicParsing; Write-Host 'Server is running'; exit 0 } catch { Write-Host 'Server check failed'; exit 1 }"
    set PS_EXIT_CODE=!ERRORLEVEL!
    if !PS_EXIT_CODE! EQU 0 (
        echo [%TIME%] Server IS running, but wait-on failed. Proceeding anyway...
        goto :launch_electron
    ) else (
        echo [%TIME%] Server is NOT running. Exiting.
        exit /b 1
    )
)

:launch_electron
echo [%TIME%] ========================================
echo [%TIME%] Starting Electron...
echo [%TIME%] Running: npx electron .
echo [%TIME%] Current directory before Electron: %CD%
echo [%TIME%] ========================================
set START_ELECTRON=%TIME%
cd /d "%~dp0\.."
echo [%TIME%] Changed to directory: %CD%
echo [%TIME%] Launching Electron now...
npx electron .
set ELECTRON_EXIT_CODE=%ERRORLEVEL%
set END_ELECTRON=%TIME%
echo [%TIME%] ========================================
echo [%TIME%] Electron process ended (Started: %START_ELECTRON%, Ended: %END_ELECTRON%, Exit code: %ELECTRON_EXIT_CODE%)
echo [%TIME%] ========================================
if %ELECTRON_EXIT_CODE% NEQ 0 (
    echo [%TIME%] ERROR: Electron exited with code %ELECTRON_EXIT_CODE%
    exit /b %ELECTRON_EXIT_CODE%
)
echo [%TIME%] Electron process ended normally
