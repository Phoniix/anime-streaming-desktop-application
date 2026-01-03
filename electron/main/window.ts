import { BrowserWindow, session } from "electron";
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { isDev } from "../utils/env.js";

// ES module equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Setup Referer headers for video CDNs that require them
 * This is needed for providers like AnimeUnity (vixcloud.co) that check Referer headers
 */
function setupVideoCDNHeaders() {
    const defaultSession = session.defaultSession;
    
    // Intercept requests to video CDN domains and add appropriate Referer headers
    defaultSession.webRequest.onBeforeSendHeaders(
        {
            urls: [
                'https://vixcloud.co/*',
                'https://*.scws-content.net/*',
                'https://*.netmagcdn.com/*',
            ],
        },
        (details, callback) => {
            const refererMap: Record<string, string> = {
                'vixcloud.co': 'https://www.animeunity.to',
                'scws-content.net': 'https://www.animeunity.to',
                'netmagcdn.com': 'https://hianime.to',
            };
            
            // Find matching domain
            let referer: string | undefined;
            for (const [domain, ref] of Object.entries(refererMap)) {
                if (details.url.includes(domain)) {
                    referer = ref;
                    break;
                }
            }
            
            if (referer) {
                details.requestHeaders['Referer'] = referer;
                console.log(`[Electron] Added Referer header for ${details.url.substring(0, 80)}: ${referer}`);
            }
            
            callback({ requestHeaders: details.requestHeaders });
        }
    );
    
    console.log('[Electron] Video CDN header interceptor configured');
}

export function createWindow (): BrowserWindow {
    console.log('Creating browser window...');
    console.log('isDev:', isDev);
    console.log('__dirname:', __dirname);
    
    // Setup video CDN headers before creating window
    setupVideoCDNHeaders();
    
    const preloadPath = join(__dirname, '../preload/preload.js');
    console.log('Preload path:', preloadPath);

    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: preloadPath,
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false,
            webSecurity: !isDev, // Disable web security in dev mode for CORS (video streaming, AniList API)
        },
        show: false, // Don't show until ready
        titleBarStyle: 'default',
    });

    // Load the app
    if (isDev) {
        // Development: Load from Vite dev server
        const devUrl = 'http://localhost:3000';
        console.log('Loading dev URL:', devUrl);
        mainWindow.loadURL(devUrl).catch((error) => {
            console.error('Error loading dev URL:', error);
        });
        // Open DevTools in development
        mainWindow.webContents.openDevTools();
    } else {
        // Production: Load from built files
        const indexPath = join(__dirname, '../../dist/index.html');
        console.log('Loading production file:', indexPath);
        mainWindow.loadFile(indexPath).catch((error) => {
            console.error('Error loading production file:', error);
        });
    }

    // Show window when ready to prevent visual flash
    mainWindow.once('ready-to-show', () => {
        console.log('Window ready to show');
        mainWindow.show();

        // Focus on window creation
        if (isDev) {
            mainWindow.focus();
        }
    });

    // Handle load errors
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
        console.error('Failed to load:', errorCode, errorDescription);
    });

    // Handle window closed
    mainWindow.on('closed', () => {
        console.log('Window closed');
        // Dereference the window object
    });

    return mainWindow;
}