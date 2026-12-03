#!/usr/bin/env node
/**
 * Verifies the *packed* npm tarball works the way consumers will use it:
 *   - every entry in package.json "exports" resolves via import() and require()
 *   - TypeScript resolves the types for every entry under both
 *     `moduleResolution: "bundler"` and `"node16"` (ESM and CJS consumers)
 *   - the <script> build and stylesheet are shipped
 *
 * Usage: npm run build && node scripts/check-package.mjs [workDir]
 * Needs network access to install react/react-dom into the temp project.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const work = process.argv[2]
  ? resolve(process.argv[2])
  : mkdtempSync(join(tmpdir(), 'kaptha-pkg-check-'));
const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');

let failures = 0;
const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg, detail = '') => {
  failures += 1;
  console.log(`  ✗ ${msg}${detail ? `\n${detail.replace(/^/gm, '      ')}` : ''}`);
};
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: 'pipe' });

if (!existsSync(join(root, 'dist', 'index.mjs'))) {
  console.error('dist/ is missing: run `npm run build` first.');
  process.exit(1);
}

// 1. Pack and install into a fresh consumer project
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
console.log(`Packing ${pkg.name}@${pkg.version} → ${work}`);
const tarball = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', work], root))[0].filename;
writeFileSync(join(work, 'package.json'), JSON.stringify({ name: 'consumer', private: true }));
run('npm', ['install', '--no-audit', '--no-fund', `./${tarball}`, 'react@^19', 'react-dom@^19', '@types/react@^19'], work);

const installed = join(work, 'node_modules', ...pkg.name.split('/'));
const subpaths = Object.keys(pkg.exports).filter((p) => p !== './package.json');

// 2. Runtime resolution: import() and require() of every JS export
console.log('\nRuntime resolution');
const runtimeCheck = `
  const { createRequire } = require('node:module');
  const req = createRequire(process.cwd() + '/');
  const out = {};
  (async () => {
    for (const sub of ${JSON.stringify(subpaths)}) {
      if (sub.endsWith('.css')) continue;
      const spec = ${JSON.stringify(pkg.name)} + sub.slice(1);
      const cjs = req(spec);
      const esm = await import(req.resolve(spec).replace(/\\.js$/, '.mjs'));
      out[sub] = { cjs: Object.keys(cjs).sort(), esm: Object.keys(esm).sort() };
    }
    console.log(JSON.stringify(out));
  })().catch((e) => { console.error(e.stack); process.exit(1); });
`;
let exportsByEntry = {};
try {
  exportsByEntry = JSON.parse(run(process.execPath, ['-e', runtimeCheck], work).trim().split('\n').pop());
  for (const [sub, { cjs, esm }] of Object.entries(exportsByEntry)) {
    const missing = esm.filter((k) => !cjs.includes(k));
    missing.length
      ? fail(`${sub}: CJS build is missing exports present in ESM`, missing.join(', '))
      : ok(`${sub}: import() and require() both load (${esm.length} exports)`);
  }
} catch (e) {
  fail('importing the package failed', String(e.stderr || e.message));
}

const expect = (sub, names) => {
  const have = exportsByEntry[sub]?.esm ?? [];
  const missing = names.filter((n) => !have.includes(n));
  missing.length ? fail(`${sub} is missing ${missing.join(', ')}`) : ok(`${sub} exports ${names.join(', ')}`);
};
expect('.', ['default', 'MJMLConverter', 'formatEmailBuilderVariable', 'replaceEmailBuilderVariable']);
expect('./vanilla', ['createEditor', 'KapthaEmailEditor', 'version', 'default']);

// 3. Shipped assets
console.log('\nAssets');
for (const file of [pkg.unpkg, 'dist/style.css', 'dist/THIRD_PARTY_NOTICES.md', 'LICENSE', 'README.md']) {
  existsSync(join(installed, file)) ? ok(`${file} is in the tarball`) : fail(`${file} is missing from the tarball`);
}
const firstLine = readFileSync(join(installed, 'dist/index.mjs'), 'utf8').slice(0, 13);
firstLine === '"use client";' ? ok('React entry starts with "use client"') : fail('React entry lacks "use client"');

// 4. TypeScript resolution under bundler and node16 (ESM + CJS)
console.log('\nTypeScript resolution');
const consumer = `
import KapthaEmailEditor, { type EditorMethods, type KapthaEmailEditorProps, MJMLConverter } from '${pkg.name}';
import { createEditor, type VanillaEditorOptions, type KapthaEmailEditor as Vanilla } from '${pkg.name}/vanilla';
const props: KapthaEmailEditorProps = { minHeight: '600px', onReady: () => {} };
const opts: VanillaEditorOptions = { container: 'x' };
const make: (o: VanillaEditorOptions) => Vanilla = createEditor;
let methods: EditorMethods | null = null;
export { KapthaEmailEditor, MJMLConverter, props, opts, make, methods };
`;
const modes = [
  { name: 'bundler', file: 'bundler.ts', options: { module: 'esnext', moduleResolution: 'bundler' } },
  { name: 'node16 (ESM consumer)', file: 'esm.mts', options: { module: 'node16', moduleResolution: 'node16' } },
  { name: 'node16 (CJS consumer)', file: 'cjs.cts', options: { module: 'node16', moduleResolution: 'node16' } },
];
for (const mode of modes) {
  const dir = join(work, `ts-${mode.file.replace('.', '-')}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, mode.file), consumer);
  writeFileSync(
    join(dir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: { ...mode.options, strict: true, noEmit: true, jsx: 'react-jsx', skipLibCheck: false, types: [], lib: ['es2020', 'dom'] },
      files: [mode.file],
    }),
  );
  try {
    run(process.execPath, [tsc, '-p', dir], work);
    ok(`types resolve with ${mode.name}`);
  } catch (e) {
    fail(`types fail with ${mode.name}`, String(e.stdout || e.message).trim());
  }
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll package checks passed');
if (!process.argv[2]) rmSync(work, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
