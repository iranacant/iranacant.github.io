// Copies the built React app (dist/) into Laravel's public folder so a single
// Laravel server can serve both the API and the SPA in production.
import fs from 'node:fs';
import path from 'node:path';
import { rootDir, backendDir } from './laravel.mjs';

const dist = path.join(rootDir, 'dist');
const publicDir = path.join(backendDir, 'public');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run "vite build" first.');
  process.exit(1);
}

for (const entry of fs.readdirSync(dist)) {
  const src = path.join(dist, entry);
  const dest = path.join(publicDir, entry);
  if (entry === 'assets') {
    fs.rmSync(dest, { recursive: true, force: true });
  }
  fs.cpSync(src, dest, { recursive: true });
}

console.log('Copied dist -> backend/public');
