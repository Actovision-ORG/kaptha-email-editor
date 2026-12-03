# Kaptha Email Editor - Svelte Demo

A Vite + Svelte 4 app that mounts the editor with the framework-agnostic
`createEditor()` API. No API key needed.

## Getting started

```bash
# 1. Build the package (from the repository root)
npm install && npm run build

# 2. Run the demo
cd demo/svelte
npm install
npm run dev        # http://localhost:5173
```

## The wrapper component

[`KapthaEmailEditor.svelte`](./src/lib/KapthaEmailEditor.svelte) is a small,
copy-pasteable component:

- creates the editor in `onMount` and destroys it in `onDestroy`
- dispatches `ready`, `designChange`, `save` and `error` events
- keeps `isDarkMode` in sync
- exposes `getEditor()` (use `bind:this`) so parents can call `exportHtml()`, `loadDesign()` and so on

```svelte
<KapthaEmailEditor
  {customBlocks}
  minHeight="600px"
  on:ready={(e) => console.log('ready', e.detail)}
  on:designChange={(e) => console.log(e.detail)}
/>
```

The editor renders with React internally; `react` and `react-dom` are peer
dependencies of the package (npm installs them automatically).
