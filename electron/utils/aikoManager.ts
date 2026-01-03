import { spawn, ChildProcess } from 'child_process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { isDev } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = join(__dirname, '../../..');
const AIKO_DIR = join(PROJECT_ROOT, 'services/aiko');

let aikoProcess: ChildProcess | null = null;
const AIKO_PORT = 3004;
const AIKO_URL = `http://localhost:${AIKO_PORT}`;

export function isAikoAvailable(): boolean {
    try {
        return existsSync(AIKO_DIR) && existsSync(join(AIKO_DIR, 'package.json'));
    } catch {
        return false;
    }
}

export async function isAikoRunning(): Promise<boolean> {
    try {
        const http = await import('http');
        return new Promise((resolve) => {
            const req = http.get(`${AIKO_URL}/`, { timeout: 2000 }, (res) => {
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

export async function startAiko(): Promise<boolean> {
    if (await isAikoRunning()) {
        console.log('[Aiko] Already running on', AIKO_URL);
        return true;
    }

    if (!isAikoAvailable()) {
        console.warn('[Aiko] Directory not found at:', AIKO_DIR);
        return false;
    }

    console.log('[Aiko] Starting Aiko from:', AIKO_DIR);
    console.log('[Aiko] Will be available at:', AIKO_URL);

    try {
        aikoProcess = spawn('npm', ['start'], {
            cwd: AIKO_DIR,
            shell: true,
            stdio: isDev ? 'inherit' : 'pipe',
            env: {
                ...process.env,
                PORT: AIKO_PORT.toString(),
            },
        });

        aikoProcess.on('error', (error) => {
            console.error('[Aiko] Failed to start:', error);
            aikoProcess = null;
        });

        aikoProcess.on('exit', (code, signal) => {
            console.log(`[Aiko] Process exited with code ${code}, signal ${signal}`);
            aikoProcess = null;
        });

        await new Promise((resolve) => setTimeout(resolve, 3000));

        const isRunning = await isAikoRunning();
        if (isRunning) {
            console.log('[Aiko] ✅ Successfully started and verified');
            return true;
        } else {
            console.warn('[Aiko] ⚠️ Process started but server not responding');
            return false;
        }
    } catch (error) {
        console.error('[Aiko] Error starting:', error);
        aikoProcess = null;
        return false;
    }
}

export function stopAiko(): void {
    if (aikoProcess) {
        console.log('[Aiko] Stopping Aiko...');
        aikoProcess.kill('SIGTERM');
        aikoProcess = null;
    }
}

export function getAikoUrl(): string {
    return AIKO_URL;
}

