import { spawn, ChildProcess } from 'child_process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { isDev } from './env.js';

// ES module equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to consumet-api directory (should be ../consumet-api from project root)
const PROJECT_ROOT = join(__dirname, '../../..');
const CONSUMET_DIR = join(PROJECT_ROOT, '../consumet-api');

let consumetProcess: ChildProcess | null = null;
const CONSUMET_PORT = 3001;
const CONSUMET_URL = `http://localhost:${CONSUMET_PORT}`;

/**
 * Check if Consumet API directory exists
 */
export function isConsumetAvailable(): boolean {
    try {
        return existsSync(CONSUMET_DIR) && existsSync(join(CONSUMET_DIR, 'package.json'));
    } catch {
        return false;
    }
}

/**
 * Check if Consumet API is already running
 */
export async function isConsumetRunning(): Promise<boolean> {
    try {
        // Use http.get for Node.js compatibility (fetch may not be available in all Electron versions)
        // Use root endpoint for health check (Consumet doesn't have a /health endpoint)
        const http = await import('http');
        return new Promise((resolve) => {
            const req = http.get(`${CONSUMET_URL}/`, { timeout: 2000 }, (res) => {
                resolve(res.statusCode === 200);
            });
            req.on('error', () => resolve(false));
            req.on('timeout', () => {
                req.destroy();
                resolve(false);
            });
        });
    } catch {
        return false;
    }
}

/**
 * Start Consumet API as a child process
 */
export async function startConsumet(): Promise<boolean> {
    // Check if already running
    if (await isConsumetRunning()) {
        console.log('[Consumet] Already running on', CONSUMET_URL);
        return true;
    }

    // Check if Consumet directory exists
    if (!isConsumetAvailable()) {
        console.warn('[Consumet] Directory not found at:', CONSUMET_DIR);
        console.warn('[Consumet] Run "npm run setup:consumet" to set up Consumet API');
        return false;
    }

    console.log('[Consumet] Starting Consumet API from:', CONSUMET_DIR);
    console.log('[Consumet] Will be available at:', CONSUMET_URL);

    try {
        // Spawn npm start in the consumet-api directory
        consumetProcess = spawn('npm', ['start'], {
            cwd: CONSUMET_DIR,
            shell: true,
            stdio: isDev ? 'inherit' : 'pipe', // Show output in dev mode
            env: {
                ...process.env,
                PORT: CONSUMET_PORT.toString(),
            },
        });

        consumetProcess.on('error', (error) => {
            console.error('[Consumet] Failed to start:', error);
            consumetProcess = null;
        });

        consumetProcess.on('exit', (code, signal) => {
            console.log(`[Consumet] Process exited with code ${code}, signal ${signal}`);
            consumetProcess = null;
        });

        // Wait a bit for the server to start
        await new Promise((resolve) => setTimeout(resolve, 3000));

        // Check if it's actually running
        const isRunning = await isConsumetRunning();
        if (isRunning) {
            console.log('[Consumet] ✅ Successfully started and verified');
            return true;
        } else {
            console.warn('[Consumet] ⚠️ Process started but server not responding');
            return false;
        }
    } catch (error) {
        console.error('[Consumet] Error starting:', error);
        consumetProcess = null;
        return false;
    }
}

/**
 * Stop Consumet API process
 */
export function stopConsumet(): void {
    if (consumetProcess) {
        console.log('[Consumet] Stopping Consumet API...');
        consumetProcess.kill('SIGTERM');
        consumetProcess = null;
    }
}

/**
 * Get Consumet API URL
 */
export function getConsumetUrl(): string {
    return CONSUMET_URL;
}

