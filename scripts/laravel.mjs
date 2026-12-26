// Starts the Laravel backend with PHP's built-in web server.
// Usage: node scripts/laravel.mjs serve --host=127.0.0.1 --port=8000
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(__dirname, '..');
export const backendDir = path.join(rootDir, 'backend');

export function findPhp() {
  if (process.env.PHP_BIN) return process.env.PHP_BIN;
  const bundled = path.join(backendDir, '.php', process.platform === 'win32' ? 'php.exe' : 'php');
  if (fs.existsSync(bundled)) return bundled;
  return 'php';
}

export function startLaravel({ host = '127.0.0.1', port = 8000, env = {} } = {}) {
  const php = findPhp();
  const publicDir = path.join(backendDir, 'public');
  const router = path.join(
    backendDir,
    'vendor',
    'laravel',
    'framework',
    'src',
    'Illuminate',
    'Foundation',
    'resources',
    'server.php',
  );
  const args = ['-S', `${host}:${port}`, '-t', publicDir, router];
  return spawn(php, args, {
    cwd: publicDir,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  let host = '127.0.0.1';
  let port = 8000;
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--host' && args[i + 1]) host = args[++i];
    else if (arg.startsWith('--host=')) host = arg.split('=')[1];
    else if (arg === '--port' && args[i + 1]) port = args[++i];
    else if (arg.startsWith('--port=')) port = arg.split('=')[1];
    else if (/^\d+$/.test(arg)) port = arg;
  }

  const child = startLaravel({ host, port });
  const stop = () => {
    try {
      child.kill();
    } catch {
      /* already stopped */
    }
  };
  process.on('SIGINT', () => {
    stop();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    stop();
    process.exit(0);
  });
  child.on('exit', (code) => process.exit(code ?? 0));
}
