# Kaptha Email Editor - React Demo

A Vite + React app using the `<KapthaEmailEditor />` component. No API key needed.

## Getting started

```bash
# 1. Build the package (from the repository root)
npm install && npm run build

# 2. Run the demo
cd demo/react
npm install
npm run dev        # http://localhost:5173
```

## What it shows

- Rendering the editor with custom blocks
- `onReady`, `onDesignChange` and `onError` callbacks (the header shows the live component count)
- Calling editor methods through a ref (`Export HTML via ref` button)

```tsx
import { useRef } from 'react';
import KapthaEmailEditor, { type EditorMethods } from '@actovision/kaptha-email-editor';

function App() {
  const editorRef = useRef<EditorMethods>(null);

  return (
    <KapthaEmailEditor
      ref={editorRef}
      minHeight="600px"
      customBlocks={customBlocks}
      onReady={() => console.log('Editor ready!')}
      onDesignChange={(design) => console.log(design.components.length)}
    />
  );
}
```

### Props

| Prop             | Description                                              |
| ---------------- | -------------------------------------------------------- |
| `initialDesign`  | Design to load on mount                                  |
| `customBlocks`   | Reusable blocks shown under "Custom Blocks"              |
| `variables`      | `{ label, value }` personalization variables             |
| `isDarkMode`     | Dark theme                                               |
| `exportButton`   | Show the toolbar Export button (default `true`)          |
| `saveButton`     | Show the toolbar Save button (default `true`)            |
| `showPoweredBy`  | Show the "Powered by Actovision" credit (default `true`) |
| `minHeight`      | Minimum height of the editor container (default `600px`) |
| `onReady`        | Editor mounted; ref methods are usable                   |
| `onDesignChange` | Design changed                                           |
| `onSave`         | Toolbar Save button clicked                              |
| `onError`        | Editor threw while rendering                             |

Ref methods: `loadDesign`, `saveDesign`, `exportHtml`, `exportMjml`, `exportJson`, `setDarkMode`, `destroy`.

## Deploying

The demo uses the package from this repository (`file:../..`), so the package has to be
built before the demo. On a static host (Render, Netlify, Vercel, Cloudflare Pages), set:

| Setting           | Value                |
| ----------------- | -------------------- |
| Root directory    | `demo/react`         |
| Build command     | `npm run build:site` |
| Publish directory | `dist`               |
| Node.js           | 24 or later          |

`build:site` installs and builds the package at the repository root, then builds the demo.
No environment variables are needed.

## End-to-end tests

```bash
npm run test:e2e      # Cypress, interactive
npm run test:e2e:ci   # headless; starts the dev server for you
```

The suite checks that the editor renders immediately with no requests to Kaptha
servers or console errors, the toolbar and custom blocks, the export modal, drag
and drop, the Social block and its exported icons, export through the ref, and undo.
