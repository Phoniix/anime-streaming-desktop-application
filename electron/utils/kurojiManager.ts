import { spawn, ChildProcess } from 'child_process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { isDev } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = join(__dirname, '../../..');
const KUROJI_DIR = join(PROJECT_ROOT, 'services/kuroji-api');

let kurojiProcess: ChildProcess | null = null;
const KUROJI_PORT = 3002;
const KUROJI_URL = `http://localhost:${KUROJI_PORT}`;

export function isKurojiAvailable(): boolean {
    try {
        return existsSync(KUROJI_DIR) && existsSync(join(KUROJI_DIR, 'package.json'));
    } catch {
        return false;
    }
}

export async function isKurojiRunning(): Promise<boolean> {
    try {
        const http = await import('http');
        return new Promise((resolve) => {
            const req = http.get(`${KUROJI_URL}/`, { timeout: 2000 }, (res) => {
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

export async function startKuroji(): Promise<boolean> {
    if (await isKurojiRunning()) {
        console.log('[Kuroji] Already running on', KUROJI_URL);
        return true;
    }

    if (!isKurojiAvailable()) {
        console.warn('[Kuroji] Directory not found at:', KUROJI_DIR);
        return false;
    }

    console.log('[Kuroji] Starting Kuroji API from:', KUROJI_DIR);
    console.log('[Kuroji] Will be available at:', KUROJI_URL);

    try {
        kurojiProcess = spawn('npm', ['start'], {
            cwd: KUROJI_DIR,
            shell: true,
            stdio: isDev ? 'inherit' : 'pipe',
            env: {
                ...process.env,
                PORT: KUROJI_PORT.toString(),
            },
        });

        kurojiProcess.on('error', (error) => {
            console.error('[Kuroji] Failed to start:', error);
            kurojiProcess = null;
        });

        kurojiProcess.on('exit', (code, signal) => {
            console.log(`[Kuroji] Process exited with code ${code}, signal ${signal}`);
            kurojiProcess = null;
        });

        await new Promise((resolve) => setTimeout(resolve, 3000));

        const isRunning = await isKurojiRunning();
        if (isRunning) {
            console.log('[Kuroji] ✅ Successfully started and verified');
            return true;
        } else {
            console.warn('[Kuroji] ⚠️ Process started but server not responding');
            return false;
        }
    } catch (error) {
        console.error('[Kuroji] Error starting:', error);
        kurojiProcess = null;
        return false;
    }
}

export function stopKuroji(): void {
    if (kurojiProcess) {
        console.log('[Kuroji] Stopping Kuroji API...');
        kurojiProcess.kill('SIGTERM');
        kurojiProcess = null;
    }
}

export function getKurojiUrl(): string {
    return KUROJI_URL;
}

