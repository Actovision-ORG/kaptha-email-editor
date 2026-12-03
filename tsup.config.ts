import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'tsup';
import pkg from './package.json';

const shared = {
  sourcemap: true,
  // CSS is injected into <head> at runtime (guarded for SSR), so consumers
  // don't need a separate stylesheet import.
  injectStyle: true,
  define: { __KAPTHA_VERSION__: JSON.stringify(pkg.version) },
} as const;

export default defineConfig([
  // npm: React component (`.`) and framework-agnostic API (`./vanilla`)
  {
    ...shared,
    entry: { index: 'src/index.tsx', vanilla: 'src/vanilla.ts' },
    format: ['cjs', 'esm'],
    dts: true,
    // dependencies + peerDependencies (react, react-dom, mjml, juice) stay external
    // Mark only the React entry as a client boundary (Next.js App Router).
    // Added after bundling because esbuild drops module directives, and kept
    // off `vanilla`/chunks so non-React bundlers don't warn about it.
    async onSuccess() {
      for (const file of ['dist/index.mjs', 'dist/index.js']) {
        const code = await readFile(file, 'utf8');
        if (!code.startsWith('"use client";')) await writeFile(file, `"use client";${code}`);
      }
    },
  },
  // <script> tag build: window.KapthaEmailEditor, React bundled in.
  // Served for free from npm CDNs (unpkg / jsDelivr) — no infrastructure needed.
  {
    ...shared,
    entry: { 'kaptha-email-editor': 'src/vanilla.ts' },
    format: ['iife'],
    globalName: 'KapthaEmailEditor',
    platform: 'browser',
    minify: true,
    noExternal: [/.*/],
    // Node-only; MJMLConverter only requires them when `window` is undefined
    external: ['mjml', 'juice'],
    define: {
      ...shared.define,
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
    outExtension: () => ({ js: '.global.js' }),
    banner: {
      js: `/*! ${pkg.name} v${pkg.version} | MIT | Bundled third-party licenses: THIRD_PARTY_NOTICES.md */`,
    },
    // Record exactly which packages are bundled, then write their licenses
    metafile: true,
    onSuccess: 'node scripts/generate-notices.mjs',
  },
  // Plain stylesheet for SSR apps that want styles before JS loads:
  // import '@actovision/kaptha-email-editor/style.css'
  {
    entry: { style: 'src/react/assets/css/EmailEditor.css' },
    minify: true,
  },
]);
