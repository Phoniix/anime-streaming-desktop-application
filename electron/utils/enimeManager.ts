import { spawn, ChildProcess } from 'child_process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { isDev } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = join(__dirname, '../../..');
const ENIME_DIR = join(PROJECT_ROOT, 'services/enime-api');

let enimeProcess: ChildProcess | null = null;
const ENIME_PORT = 3003;
const ENIME_URL = `http://localhost:${ENIME_PORT}`;

export function isEnimeAvailable(): boolean {
    try {
        return existsSync(ENIME_DIR) && existsSync(join(ENIME_DIR, 'package.json'));
    } catch {
        return false;
    }
}

export async function isEnimeRunning(): Promise<boolean> {
    try {
        const http = await import('http');
        return new Promise((resolve) => {
            const req = http.get(`${ENIME_URL}/`, { timeout: 2000 }, (res) => {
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

export async function startEnime(): Promise<boolean> {
    if (await isEnimeRunning()) {
        console.log('[Enime] Already running on', ENIME_URL);
        return true;
    }

    if (!isEnimeAvailable()) {
        console.warn('[Enime] Directory not found at:', ENIME_DIR);
        return false;
    }

    console.log('[Enime] Starting Enime API from:', ENIME_DIR);
    console.log('[Enime] Will be available at:', ENIME_URL);

    try {
        enimeProcess = spawn('npm', ['start'], {
            cwd: ENIME_DIR,
            shell: true,
            stdio: isDev ? 'inherit' : 'pipe',
            env: {
                ...process.env,
                PORT: ENIME_PORT.toString(),
            },
        });

        enimeProcess.on('error', (error) => {
            console.error('[Enime] Failed to start:', error);
            enimeProcess = null;
        });

        enimeProcess.on('exit', (code, signal) => {
            console.log(`[Enime] Process exited with code ${code}, signal ${signal}`);
            enimeProcess = null;
        });

        await new Promise((resolve) => setTimeout(resolve, 3000));

        const isRunning = await isEnimeRunning();
        if (isRunning) {
            console.log('[Enime] ✅ Successfully started and verified');
            return true;
        } else {
            console.warn('[Enime] ⚠️ Process started but server not responding');
            return false;
        }
    } catch (error) {
        console.error('[Enime] Error starting:', error);
        enimeProcess = null;
        return false;
    }
}

export function stopEnime(): void {
    if (enimeProcess) {
        console.log('[Enime] Stopping Enime API...');
        enimeProcess.kill('SIGTERM');
        enimeProcess = null;
    }
}

export function getEnimeUrl(): string {
    return ENIME_URL;
}

