import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Wait for the server, then launch Electron
const waitOn = spawn('npx', ['wait-on', 'http://localhost:3000'], {
  stdio: 'inherit',
  shell: true,
  cwd: join(__dirname, '..'),
});

waitOn.on('close', (code) => {
  if (code === 0) {
    // Server is ready, launch Electron
    const electron = spawn('npx', ['electron', '.'], {
      stdio: 'inherit',
      shell: true,
      cwd: join(__dirname, '..'),
    });

    electron.on('close', (code) => {
      process.exit(code || 0);
    });
  } else {
    process.exit(code || 1);
  }
});

