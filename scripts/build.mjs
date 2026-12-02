import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { build as esbuild } from 'esbuild';

const rootDir = process.cwd();
const extraViteArgs = process.argv.slice(2);
const viteBin = path.resolve(
  rootDir,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'vite.cmd' : 'vite'
);

// 1. Build Vite frontend + PWA assets into dist/
execFileSync(viteBin, ['build', ...extraViteArgs], {
  cwd: rootDir,
  stdio: 'inherit',
});

// 2. Bundle server.ts + serverNotifications.ts + server/catalog.mjs into standalone server.js
const serverOutFile = path.resolve(rootDir, 'server.js');
await esbuild({
  entryPoints: [path.resolve(rootDir, 'server.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: serverOutFile,
});

// 3. Verify both production artifacts exist
const distIndex = path.resolve(rootDir, 'dist', 'index.html');
if (!fs.existsSync(distIndex)) {
  throw new Error(`Production frontend build missing: ${distIndex}`);
}
if (!fs.existsSync(serverOutFile)) {
  throw new Error(`Production server build missing: ${serverOutFile}`);
}

const serverSizeKb = (fs.statSync(serverOutFile).size / 1024).toFixed(1);
console.log(`Production server bundle ready: server.js (${serverSizeKb} KB)`);
