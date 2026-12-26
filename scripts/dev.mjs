// Development runner: Laravel API on 127.0.0.1:8000 + Vite dev server on 127.0.0.1:3000.
// Vite proxies /api and /uploads to Laravel (see vite.config.ts).
import { spawn } from 'node:child_process';
import path from 'node:path';
import { rootDir, startLaravel } from './laravel.mjs';

const apiPort = process.env.API_PORT || '8000';
const api = startLaravel({ port: apiPort });

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const web = spawn(process.execPath, [viteBin, '--host', '127.0.0.1', '--port', '3000'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env, LARAVEL_URL: `http://127.0.0.1:${apiPort}` },
});

let stopping = false;
function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  try {
    api.kill();
  } catch {
    /* already stopped */
  }
  try {
    web.kill();
  } catch {
    /* already stopped */
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
api.on('exit', (code) => shutdown(code ?? 0));
web.on('exit', (code) => shutdown(code ?? 0));
