import { spawn, ChildProcess } from 'child_process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { isDev } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = join(__dirname, '../../..');
const SEANIME_DIR = join(PROJECT_ROOT, 'services/seanime');

let seanimeProcess: ChildProcess | null = null;
const SEANIME_PORT = 43211;
const SEANIME_URL = `http://localhost:${SEANIME_PORT}`;

export function isSeanimeAvailable(): boolean {
    try {
        // Seanime can be a Rust project (Cargo.toml) or Node.js project (package.json)
        return existsSync(SEANIME_DIR) && (
            existsSync(join(SEANIME_DIR, 'package.json')) ||
            existsSync(join(SEANIME_DIR, 'Cargo.toml'))
        );
    } catch {
        return false;
    }
}

export async function isSeanimeRunning(): Promise<boolean> {
    try {
        const http = await import('http');
        return new Promise((resolve) => {
            const req = http.get(`${SEANIME_URL}/`, { timeout: 2000 }, (res) => {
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

export async function startSeanime(): Promise<boolean> {
    if (await isSeanimeRunning()) {
        console.log('[Seanime] Already running on', SEANIME_URL);
        return true;
    }

    if (!isSeanimeAvailable()) {
        console.warn('[Seanime] Directory not found at:', SEANIME_DIR);
        return false;
    }

    console.log('[Seanime] Starting Seanime from:', SEANIME_DIR);
    console.log('[Seanime] Will be available at:', SEANIME_URL);

    try {
        // Check if it's a Rust project or Node.js project
        const isRustProject = existsSync(join(SEANIME_DIR, 'Cargo.toml'));
        const command = isRustProject ? 'cargo' : 'npm';
        const args = isRustProject ? ['run', '--release'] : ['start'];
        
        seanimeProcess = spawn(command, args, {
            cwd: SEANIME_DIR,
            shell: true,
            stdio: isDev ? 'inherit' : 'pipe',
            env: {
                ...process.env,
                PORT: SEANIME_PORT.toString(),
            },
        });

        seanimeProcess.on('error', (error) => {
            console.error('[Seanime] Failed to start:', error);
            seanimeProcess = null;
        });

        seanimeProcess.on('exit', (code, signal) => {
            console.log(`[Seanime] Process exited with code ${code}, signal ${signal}`);
            seanimeProcess = null;
        });

        await new Promise((resolve) => setTimeout(resolve, 3000));

        const isRunning = await isSeanimeRunning();
        if (isRunning) {
            console.log('[Seanime] ✅ Successfully started and verified');
            return true;
        } else {
            console.warn('[Seanime] ⚠️ Process started but server not responding');
            return false;
        }
    } catch (error) {
        console.error('[Seanime] Error starting:', error);
        seanimeProcess = null;
        return false;
    }
}

export function stopSeanime(): void {
    if (seanimeProcess) {
        console.log('[Seanime] Stopping Seanime...');
        seanimeProcess.kill('SIGTERM');
        seanimeProcess = null;
    }
}

export function getSeanimeUrl(): string {
    return SEANIME_URL;
}

