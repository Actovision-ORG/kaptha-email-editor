#!/usr/bin/env node
/**
 * Writes dist/THIRD_PARTY_NOTICES.md for the standalone <script> build, which
 * bundles third-party code (React, React DnD, Lucide, DOMPurify, ...).
 *
 * The package list comes from esbuild's metafile, so it always matches what
 * is actually inside dist/kaptha-email-editor.global.js. The ESM/CJS builds
 * don't bundle dependencies (npm installs them with their own licenses).
 *
 * Run automatically by the build (tsup onSuccess for the IIFE config).
 */
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const metafilePath = join(root, 'dist', 'metafile-iife.json');
const outPath = join(root, 'dist', 'THIRD_PARTY_NOTICES.md');

if (!existsSync(metafilePath)) {
  console.error(`Missing ${metafilePath}; build the IIFE bundle with metafile: true first.`);
  process.exit(1);
}

const metafile = JSON.parse(readFileSync(metafilePath, 'utf8'));
const bundle = Object.values(metafile.outputs).find((o) => o.entryPoint);

// Package directories of every node_modules input that contributed bytes
const pkgDirs = new Set();
for (const [input, info] of Object.entries(bundle.inputs)) {
  if (!info.bytesInOutput) continue;
  const match = input.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
  if (match) pkgDirs.add(match[1]);
}

const licenseFile = (dir) =>
  readdirSync(join(root, dir)).find((f) => /^(licen[cs]e|copying)(\.|$)/i.test(f));

const packages = [...pkgDirs]
  .map((dir) => {
    const pkg = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8'));
    const file = licenseFile(dir);
    return {
      name: pkg.name,
      version: pkg.version,
      license: typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? 'UNKNOWN',
      homepage: pkg.homepage ?? (typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url) ?? '',
      text: file ? readFileSync(join(root, dir, file), 'utf8').trim() : null,
    };
  })
  // a package can appear at several paths (nested node_modules); keep one per name@version
  .filter((p, i, all) => all.findIndex((q) => q.name === p.name && q.version === p.version) === i)
  .sort((a, b) => a.name.localeCompare(b.name));

const self = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const lines = [
  '# Third-party notices',
  '',
  `\`dist/kaptha-email-editor.global.js\` (the standalone \`<script>\` build of ${self.name}) bundles the following open-source packages.`,
  'Their licenses are reproduced below. The ESM and CommonJS builds do not bundle these; npm installs them separately.',
  '',
  '| Package | Version | License |',
  '| ------- | ------- | ------- |',
  ...packages.map((p) => `| ${p.name} | ${p.version} | ${p.license} |`),
  '',
];
for (const p of packages) {
  lines.push('---', '', `## ${p.name}@${p.version} (${p.license})`, '');
  if (p.homepage) lines.push(p.homepage.replace(/^git\+/, ''), '');
  lines.push(p.text ? ['```', p.text, '```'].join('\n') : `License: ${p.license} (no license file in the package).`, '');
}

writeFileSync(outPath, lines.join('\n'));
rmSync(metafilePath); // build metadata isn't needed in the published package

const missing = packages.filter((p) => !p.text).map((p) => p.name);
console.log(`THIRD_PARTY_NOTICES.md: ${packages.length} packages${missing.length ? ` (no license file: ${missing.join(', ')})` : ''}`);
