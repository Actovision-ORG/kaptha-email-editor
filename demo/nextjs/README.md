# Kaptha Email Editor - Next.js Demo

A Next.js 16 (React 19) App Router app using the `<KapthaEmailEditor />` component. No API key needed.

## Getting started

```bash
# 1. Build the package (from the repository root)
npm install && npm run build

# 2. Run the demo
cd demo/nextjs
npm install
npm run dev        # http://localhost:3000
```

## Notes

- The package marks itself as a client component (`"use client"`), so it can be
  imported from any page. This demo's page is a client component because it keeps
  the design in `useState`.
- The editor is pre-rendered on the server; styles are injected when the client
  JavaScript loads. To avoid a flash of unstyled content, also import the
  stylesheet in your root layout:

  ```ts
  import '@actovision/kaptha-email-editor/style.css';
  ```

- To render HTML on the server (for example before sending an email), install the
  optional peers and use `MJMLConverter`:

  ```bash
  npm install mjml juice
  ```

  ```ts
  import { MJMLConverter } from '@actovision/kaptha-email-editor';

  const converter = new MJMLConverter();
  const mjml = converter.templateToMJML({ name: 'Welcome', components: design.components });
  const html = await converter.mjmlToHTML(mjml);
  ```
