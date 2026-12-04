// Builds the SharePoint copy: sharepoint/dist/grant-tracker.html, one file with its script, styles
// and prices inside. Run: npm run build:sharepoint  (--offline keeps the saved prices.json)
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inlineAssets, pageProblems } from './inline.mjs';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const root = here('..');
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, stdio: 'inherit', shell: false });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

// Fresh prices unless asked not to: a page built on old prices shows old values.
if (!process.argv.includes('--offline')) run(process.execPath, [here('fetch-prices.mjs')]);
run(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--config', here('vite.config.ts'), '--logLevel', 'warn']);

const build = here('.build');
// The page sits in .build/sharepoint/; its script and style paths are relative to it ("../assets/...").
const page = join(build, 'sharepoint');
const html = inlineAssets(readFileSync(join(page, 'index.html'), 'utf8'), (p) => readFileSync(join(page, p), 'utf8'));
const problems = pageProblems(html);
if (problems.length) {
  console.error(`The page breaks a SharePoint rule:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
mkdirSync(here('dist'), { recursive: true });
const out = here('dist/grant-tracker.html');
writeFileSync(out, html);
rmSync(build, { recursive: true, force: true });
console.log(`sharepoint: ${out} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KiB, one file)`);
