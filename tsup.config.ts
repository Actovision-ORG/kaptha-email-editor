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
    clean: true,
    // dependencies + peerDependencies (react, react-dom, mjml, juice) stay external
    banner: { js: '"use client";' },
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
  },
]);
