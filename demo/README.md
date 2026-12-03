# Kaptha Email Editor - Demos

Example apps showing `@actovision/kaptha-email-editor` in different frameworks.
No API key or account is needed: the editor runs entirely in the browser.

Each demo depends on the package in this repo (`"file:../.."`), so build it first:

```bash
# from the repository root
npm install
npm run build
```

| Demo                  | Uses                                          | Run                                    |
| --------------------- | --------------------------------------------- | -------------------------------------- |
| [React](./react)      | `<KapthaEmailEditor />` component + ref       | `cd demo/react && npm i && npm run dev`  |
| [Next.js](./nextjs)   | Component in the App Router (`'use client'`)  | `cd demo/nextjs && npm i && npm run dev` |
| [Vue 3](./vue)        | `createEditor()` from `/vanilla`              | `cd demo/vue && npm i && npm run dev`    |
| [Svelte](./svelte)    | `createEditor()` from `/vanilla`              | `cd demo/svelte && npm i && npm run dev` |

## React / Next.js

```tsx
import { useRef } from 'react';
import KapthaEmailEditor, { type EditorMethods } from '@actovision/kaptha-email-editor';

function App() {
  const editorRef = useRef<EditorMethods>(null);

  return (
    <>
      <button onClick={async () => console.log(await editorRef.current?.exportHtml())}>Export</button>
      <KapthaEmailEditor
        ref={editorRef}
        minHeight="600px"
        onReady={() => console.log('Editor ready!')}
        onDesignChange={(design) => console.log('Design changed:', design)}
      />
    </>
  );
}
```

In the Next.js App Router the package already marks itself as a client component,
so it can be imported from a server component page.

## Vue, Svelte, Angular, plain JS

Other frameworks use the framework-agnostic API and mount the editor into an element:

```ts
import { createEditor } from '@actovision/kaptha-email-editor/vanilla';

const editor = createEditor({
  container: document.getElementById('editor')!,
  onReady: () => console.log('Editor ready!'),
  onChange: (design) => console.log('Design changed:', design),
});

// later
const { html, mjml } = await editor.exportHtml();
editor.destroy();
```

The editor renders with React internally. `react` and `react-dom` are peer
dependencies: npm installs them automatically; with pnpm or Yarn, add them to
your app. See the [Vue wrapper](./vue/src/components/KapthaEmailEditorWrapper.vue)
and [Svelte wrapper](./svelte/src/lib/KapthaEmailEditor.svelte) for complete
components.

Without a bundler, load the standalone build (React included) from any npm CDN:

```html
<div id="editor" style="height: 100vh"></div>
<script src="https://unpkg.com/@actovision/kaptha-email-editor@4/dist/kaptha-email-editor.global.js"></script>
<script>
  KapthaEmailEditor.createEditor({ container: '#editor' });
</script>
```

## End-to-end tests

The React demo has a Cypress suite covering loading, the toolbar, drag and drop,
social links, export and undo:

```bash
cd demo/react
npm run test:e2e      # interactive
npm run test:e2e:ci   # headless (starts the dev server)
```

Or from the repository root: `npm run test:e2e`.

## Support

- Issues: [GitHub Issues](https://github.com/Actovision-ORG/kaptha-email-editor/issues)
