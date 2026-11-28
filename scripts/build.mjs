import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { build } from 'esbuild';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
const assets = {};
async function collect(directory, prefix = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const route = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) await collect(join(directory, entry.name), route);
    else assets[route] = { type: types[extname(entry.name)], data: (await readFile(join(directory, entry.name))).toString('base64') };
  }
}
await build({ entryPoints: ['client/phone.js'], outfile: 'public/assets/phone.js', bundle: true, format: 'iife', globalName: 'NextGenPhone', target: 'es2022' });
await collect('public');
await mkdir('dist/server', { recursive: true });
await build({ entryPoints: ['worker/index.js'], outfile: 'dist/server/index.js', bundle: true, format: 'esm', platform: 'browser', target: 'es2022', banner: { js: `const assets = ${JSON.stringify(assets)};` } });
