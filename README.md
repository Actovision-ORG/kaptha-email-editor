# Kaptha Email Editor

[![npm version](https://img.shields.io/npm/v/@actovision/kaptha-email-editor.svg)](https://www.npmjs.com/package/@actovision/kaptha-email-editor)
[![CI](https://github.com/Actovision-ORG/kaptha-email-editor/actions/workflows/ci.yml/badge.svg)](https://github.com/Actovision-ORG/kaptha-email-editor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
![CodeRabbit Pull Request Reviews](https://img.shields.io/coderabbit/prs/github/Actovision-ORG/kaptha-email-editor?utm_source=oss&utm_medium=github&utm_campaign=Actovision-ORG%2Fkaptha-email-editor&labelColor=171717&color=FF570A&link=https%3A%2F%2Fcoderabbit.ai&label=CodeRabbit+Reviews)

An open-source, drag-and-drop email builder for React and any other framework, built on
[React DnD](https://react-dnd.github.io/react-dnd/) and [MJML](https://mjml.io/).

**No API key, no account, no telemetry.** The editor runs entirely in your app and never
contacts Kaptha servers. MIT licensed.

## Features

- **Drag and drop**: text, buttons, images, video, dividers, spacers, social links,
  menus, accordions, carousels, A/B (conditional) content, raw HTML, and multi-column sections
- **Custom blocks**: reusable groups of components for your brand
- **Variables**: insert personalization placeholders like `{{user.name}}`
- **Export**: JSON (to save and reload), MJML, and HTML
- **Editing comforts**: undo/redo, desktop/tablet/mobile previews, dark mode
- **Any framework**: a React component, plus a framework-agnostic API for Vue, Svelte,
  Angular or plain JavaScript, plus a `<script>` tag build
- **TypeScript** types included; React 18 and 19 supported

## Installation

```bash
npm install @actovision/kaptha-email-editor
```

`react` and `react-dom` (18 or 19) are peer dependencies. npm installs them automatically;
with pnpm or Yarn, add them to your app.

## Quick start (React)

```tsx
import { useRef } from 'react';
import KapthaEmailEditor, { type EditorMethods } from '@actovision/kaptha-email-editor';

export function EmailBuilder() {
  const editorRef = useRef<EditorMethods>(null);

  const save = () => {
    const design = editorRef.current?.saveDesign(); // JSON: store it in your backend
    console.log(design);
  };

  return (
    <>
      <button onClick={save}>Save</button>
      <KapthaEmailEditor
        ref={editorRef}
        minHeight="600px"
        onReady={() => console.log('Editor ready')}
        onDesignChange={(design) => console.log(design.components.length, 'components')}
      />
    </>
  );
}
```

Styles are injected automatically; there is no stylesheet to import.

### Next.js (App Router)

The component is already marked `"use client"`, so you can render it from any page. To
include the styles in the server-rendered HTML (avoiding a flash of unstyled content),
import the stylesheet once in your root layout:

```ts
import '@actovision/kaptha-email-editor/style.css';
```

## Other frameworks

Use the framework-agnostic API to mount the editor into any element:

```ts
import { createEditor } from '@actovision/kaptha-email-editor/vanilla';

const editor = createEditor({
  container: '#editor', // element or CSS selector
  onReady: () => console.log('Editor ready'),
  onChange: (design) => console.log(design),
});

const { html, mjml } = await editor.exportHtml();
editor.destroy(); // when your component unmounts
```

Ready-made wrapper components: [Vue 3](./demo/vue/src/components/KapthaEmailEditorWrapper.vue)
and [Svelte](./demo/svelte/src/lib/KapthaEmailEditor.svelte).

### Without a bundler

The standalone build includes React and exposes `window.KapthaEmailEditor`. Load it
from any npm CDN, and pin the version:

```html
<div id="editor" style="height: 100vh"></div>
<script src="https://cdn.jsdelivr.net/npm/@actovision/kaptha-email-editor@4/dist/kaptha-email-editor.global.js"></script>
<script>
  const editor = KapthaEmailEditor.createEditor({ container: '#editor' });
</script>
```

## API

### React component props

| Prop             | Type                            | Default   | Description                                                   |
| ---------------- | ------------------------------- | --------- | ------------------------------------------------------------- |
| `initialDesign`  | `EmailDesign`                   |           | Design to load on mount (use `ref.loadDesign` afterwards)     |
| `customBlocks`   | `CustomBlock[]`                 | `[]`      | Reusable blocks shown under "Custom Blocks"                   |
| `variables`      | `EmailBuilderVariable[]`        | `[]`      | Personalization variables (see below)                         |
| `isDarkMode`     | `boolean`                       | `false`   | Dark theme                                                    |
| `exportButton`   | `boolean`                       | `true`    | Show the toolbar Export button                                |
| `saveButton`     | `boolean`                       | `true`    | Show the toolbar Save button                                  |
| `showPoweredBy`  | `boolean`                       | `true`    | Show the small "Powered by Actovision" credit                 |
| `minHeight`      | `string`                        | `'600px'` | Minimum height of the editor container                        |
| `onReady`        | `() => void`                    |           | Editor mounted; ref methods are usable                        |
| `onLoad`         | `() => void`                    |           | Editor mounted (fires just before `onReady`)                  |
| `onDesignChange` | `(design: EmailDesign) => void` |           | Design changed                                                |
| `onSave`         | `(design: EmailDesign) => void` |           | Toolbar Save button clicked                                   |
| `onError`        | `(error: Error) => void`        |           | The editor threw while rendering                              |
| `apiKey`         | `string`                        |           | **Deprecated, ignored.** Kept so 3.x code still compiles     |

### Ref methods (`EditorMethods`)

| Method                    | Returns                                  |
| ------------------------- | ---------------------------------------- |
| `loadDesign(design)`      | Replaces the current design              |
| `saveDesign()`            | `EmailDesign` (JSON)                     |
| `exportJson()`            | `EmailDesign` (same as `saveDesign`)     |
| `exportMjml()`            | MJML string                              |
| `exportHtml()`            | `Promise<{ html, mjml }>`                |
| `setDarkMode(isDark)`     | Switches theme                           |
| `destroy()`               | Unmounts the editor                      |

### `createEditor(options)` (vanilla)

Takes `container` plus the same options as the component props (`initialDesign`,
`customBlocks`, `variables`, `isDarkMode`, `exportButton`, `saveButton`, `showPoweredBy`),
with callbacks `onReady`, `onChange`, `onSave` and `onError`. The returned editor has the
ref methods above plus `addEventListener('change' | 'save', fn)` and `removeEventListener`.

### Custom blocks

```ts
const customBlocks = [
  {
    id: 'hero',
    name: 'Hero',
    category: 'Marketing',
    components: [
      { id: 'hero-title', type: 'text', props: { text: '<h1>Welcome</h1>', align: 'center' } },
      { id: 'hero-cta', type: 'button', props: { text: 'Get started', href: 'https://example.com' } },
    ],
  },
];
```

### Variables

```tsx
<KapthaEmailEditor
  variables={[
    { label: 'First name', value: 'user.firstName' },
    { label: 'Company', value: 'company.name' },
  ]}
/>
```

Users insert them as `{{user.firstName}}`. Fill them in before sending:

```ts
import { replaceEmailBuilderVariable } from '@actovision/kaptha-email-editor';

const personalized = replaceEmailBuilderVariable(html, [
  ['user.firstName', 'Ada'],
  ['company.name', 'Acme'],
]);
```

## Rendering production HTML

`exportHtml()` in the browser returns simplified, table-based HTML, because the MJML
compiler only runs in Node. For fully responsive, client-tested HTML, send the MJML (or the
design JSON) to your server and compile it there:

```bash
npm install mjml juice   # optional peer dependencies, server only
```

```ts
import { MJMLConverter } from '@actovision/kaptha-email-editor';

const converter = new MJMLConverter();
const mjml = converter.templateToMJML({ name: 'Welcome', components: design.components });
const html = await converter.mjmlToHTML(mjml);
```

## Network and privacy

The editor makes no requests of its own: no API key check, no analytics, nothing
downloaded at runtime. Two kinds of external URL can appear in designs and exports:

- Default placeholder images and video posters point to `placehold.co` until you replace them.
- Social icons in exported emails use MJML's standard hosted icon images.

## Upgrading from 3.x

Version 4 is the open-source release: the editor is bundled in the package instead of
loaded from `code.kaptha.dev`, and the API key check is gone.

1. Remove `apiKey`. It is still accepted (with a console warning) so nothing breaks immediately.
2. If you loaded `https://code.kaptha.dev/core/embed/editor.js` directly, switch to the npm
   package or to the jsDelivr/unpkg URL above. The old URL now serves a frozen copy of the
   4.0.0 build so existing pages keep working, but it will not receive updates.
3. `onReady` now fires as soon as the editor mounts, and `onError` reports rendering errors
   (there is no key validation to fail).
4. `getWorkspaceId()` and `getValidatedDomain()` (vanilla API) are deprecated and return empty values.

See [CHANGELOG.md](./CHANGELOG.md) for everything that changed.

## Examples

Working apps in [`demo/`](./demo): [React](./demo/react), [Next.js](./demo/nextjs),
[Vue 3](./demo/vue) and [Svelte](./demo/svelte).

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup, tests and
the pull request process, and please follow our [Code of Conduct](./CODE_OF_CONDUCT.md).
To report a vulnerability, see [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE) © Actovision. The standalone `<script>` build bundles third-party
open-source packages; their licenses are in `dist/THIRD_PARTY_NOTICES.md` in the published package.

The "Powered by Actovision" credit is optional (`showPoweredBy={false}`). Keeping it is a
nice way to support the project.
