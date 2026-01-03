import { app, BrowserWindow } from 'electron';
import { createWindow } from './window.js';
import { startConsumet, stopConsumet, isConsumetAvailable } from '../utils/consumetManager.js';
import { startKuroji, stopKuroji, isKurojiAvailable } from '../utils/kurojiManager.js';
import { startEnime, stopEnime, isEnimeAvailable } from '../utils/enimeManager.js';
import { startSeanime, stopSeanime, isSeanimeAvailable } from '../utils/seanimeManager.js';
import { startAiko, stopAiko, isAikoAvailable } from '../utils/aikoManager.js';
import { isDev } from '../utils/env.js';

// Configure CORS for development
// AniList API supports CORS, but Electron enforces stricter web security
// In development, we disable webSecurity to allow CORS requests
// WARNING: Only do this in development, never in production!
function setupCORS() {
    if (isDev) {
        // Disable web security in development to allow CORS
        // This is safe for development since we control the environment
        app.commandLine.appendSwitch('disable-web-security');
        app.commandLine.appendSwitch('disable-features', 'VizDisplayCompositor');
        console.log('[Main] Web security disabled for development (CORS enabled)');
    } else {
        console.log('[Main] Production mode: Web security enabled');
    }
}

// Setup CORS before app is ready
// This must be called before app.whenReady()
setupCORS();

// Handle app lifecycle
app.whenReady().then(async () => {

    // Start all available services
    const services = [
        { name: 'Consumet', available: isConsumetAvailable(), start: startConsumet },
        { name: 'Kuroji', available: isKurojiAvailable(), start: startKuroji },
        { name: 'Enime', available: isEnimeAvailable(), start: startEnime },
        { name: 'Seanime', available: isSeanimeAvailable(), start: startSeanime },
        { name: 'Aiko', available: isAikoAvailable(), start: startAiko },
    ];

    for (const service of services) {
        if (service.available) {
            console.log(`[Main] Starting ${service.name}...`);
            try {
                const started = await service.start();
                if (started) {
                    console.log(`[Main] ✅ ${service.name} started successfully`);
                } else {
                    console.warn(`[Main] ⚠️ ${service.name} failed to start, but continuing...`);
                }
            } catch (error) {
                console.error(`[Main] ❌ Error starting ${service.name}:`, error);
            }
        } else {
            console.log(`[Main] ${service.name} not available, skipping...`);
        }
    }

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    // Stop all services when app closes
    stopConsumet();
    stopKuroji();
    stopEnime();
    stopSeanime();
    stopAiko();
    
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Cleanup on app quit
app.on('before-quit', () => {
    stopConsumet();
    stopKuroji();
    stopEnime();
    stopSeanime();
    stopAiko();
});