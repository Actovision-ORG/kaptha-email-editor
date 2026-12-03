# Kaptha Email Editor - Vue 3 Demo

A Vite + Vue 3 app that mounts the editor with the framework-agnostic
`createEditor()` API. No API key needed.

## Getting started

```bash
# 1. Build the package (from the repository root)
npm install && npm run build

# 2. Run the demo
cd demo/vue
npm install
npm run dev        # http://localhost:5173
```

## The wrapper component

[`KapthaEmailEditorWrapper.vue`](./src/components/KapthaEmailEditorWrapper.vue)
is a small, copy-pasteable component:

- creates the editor in `onMounted` and destroys it in `onBeforeUnmount`
- emits `ready`, `designChange`, `save` and `error`
- keeps `isDarkMode` in sync
- exposes `getEditor()` so parents can call `exportHtml()`, `loadDesign()` and so on

```vue
<template>
  <KapthaEmailEditorWrapper
    :custom-blocks="customBlocks"
    min-height="600px"
    @ready="(editor) => console.log('ready', editor)"
    @design-change="(design) => console.log(design)"
  />
</template>
```

The editor renders with React internally; `react` and `react-dom` are peer
dependencies of the package (npm installs them automatically).
