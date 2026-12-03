# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security
- Updated build, test and demo dependencies to resolve `npm audit` advisories. None of them
  affected the published package or its runtime dependencies.

### Changed
- `lucide-react` dependency updated from 0.555 to 1.x (the editor's icons are unchanged).
- Development: tsup 9, Jest 30.
- Demos: Vite 8, Cypress 16, Next.js 16 (React 19), Svelte 5, vue-tsc 3.

## [4.0.0] - 2026-12-03

The open-source release. The full editor now ships inside this package: no API key,
no account, no CDN, and no requests to Kaptha servers. See "Upgrading from 3.x" in the README.

### Breaking
- The editor is bundled in the package instead of loaded from `code.kaptha.dev`.
  Dependencies (`react-dnd`, `lucide-react`, `dompurify`) are now installed with it, and the
  editor uses your app's React (peer dependency, 18 or 19) instead of its own copy.
- `apiKey` is optional and ignored (a one-time console warning suggests removing it).
- `onReady` fires as soon as the editor mounts; `onLoad` fires just before it.
- `onError` reports errors thrown while rendering (there is no key validation or script loading to fail).
- `minHeight` is now applied to the editor container (it was previously ignored).
- Vanilla API: `getWorkspaceId()` and `getValidatedDomain()` are deprecated and return `""` / `null`.
- The logger defaults to errors only; enable more with `logger.setLevel(LogLevel.DEBUG)`.
- `mjml` and `juice` are optional peer dependencies, only needed for server-side HTML rendering.

### Added
- `@actovision/kaptha-email-editor/vanilla`: framework-agnostic `createEditor()` for Vue,
  Svelte, Angular and plain JavaScript.
- Standalone `<script>` build (`dist/kaptha-email-editor.global.js`, React included) exposing
  `window.KapthaEmailEditor`, served from jsDelivr/unpkg.
- `@actovision/kaptha-email-editor/style.css` for server-rendered apps.
- `MJMLConverter`, `emailTemplates` and `templateCategories` exports, for rendering HTML on the server.
- `showPoweredBy` prop/option to hide the "Powered by Actovision" credit.
- Next.js App Router support (`"use client"` entry).
- `dist/THIRD_PARTY_NOTICES.md` listing the licenses of packages bundled in the `<script>` build.
- CI (React 18 and 19, package check, Cypress e2e, demo builds) and tag-based npm releases with provenance.

### Fixed
- Social links: the default Social block, canvas, property editor and both exports now use one
  data shape. Previously a new Social block showed no icons on the canvas, and MJML export wrote
  capitalized names that matched no MJML icon. Designs saved with the old `links` shape still load.
- Exported HTML no longer hotlinks Icons8 social icons; both exports use MJML's standard icons.
- `MJMLConverter.mjmlToHTML()` works in Node ESM (it previously relied on `require`).
- Removed the `beautify` default that made `mjml-core` print a deprecation warning on every render.
- Debug `console.log` calls on render paths now go through the (quiet by default) logger.

### Removed
- API-key validation, the skeleton loader and the "API Key Validation Failed" screen.
- CDN script/stylesheet loading and the `sync-core-version` workflow.

## [3.2.2] - 2026-03-26

### Changed
- **KEBDV-54 | feat: Wrapper Updated**: The React wrapper for Kaptha Email Editor has been updated for improved compatibility and features. See PR #1 for details.

## [3.2.0] - 2026-02-16

### Changed
- **Synchronous API**: Reverted to synchronous `createEditor()` to match email editor industry standards
- Editor now renders immediately instead of waiting for API validation
- API validation happens in background with retry logic (non-blocking)
- Better user experience with instant editor rendering

### Added
- Background validation with automatic retry (3 attempts, exponential backoff)
- Clear error UI shown in editor container when validation fails
- Improved `onError` callback for handling validation failures

### Improved
- Updated API key registration link to https://app.kaptha.com
- Better type safety with proper error handling
- Simplified wrapper component (no complex async state management)

### Migration Guide

**No breaking changes!** The API remains compatible:

```typescript
// Works the same as v3.0.x
const editor = KapthaEmailEditor.createEditor({
  apiKey: 'your-api-key',
  onReady: () => console.log('Validated!'),
  onError: (error) => console.error('Validation failed:', error)
});

// Editor instance available immediately
editor.loadDesign({ components: [] });
```

Key difference: Editor renders immediately, `onReady` is called after background validation completes.

## [3.0.1] - 2025-12-06

### Fixed
- Updated all demo applications to use published npm package instead of local workspace
- Fixed infinite re-render loop in React and Next.js demos by moving customBlocks outside render scope
- Improved build compatibility for deployment platforms

### Documentation
- Updated README with framework demos section
- Added v3.0.0 migration guide and changelog
- Documented cache management with automatic date-based versioning

## [3.0.0] - 2025-12-06

### ⚠️ BREAKING CHANGES

Major API cleanup and improved developer experience.

#### API Changes
- **Cleaner Global API**: Use `KapthaEmailEditor.createEditor()` directly instead of `window.KapthaEmailEditor.createEditor()`
- Core bundle now exports `KapthaEmailEditor` as a global variable (window prefix still works but deprecated)
- Named export `createEditor` available for module imports

#### Cache Management
- **Automatic Cache Busting**: CDN URLs now include automatic date-based versioning
- Format: `editor.js?v=YYYY-MM-DD` updates daily to prevent stale caches
- Dynamic calculation: `CACHE_VERSION = new Date().toISOString().split('T')[0]`

#### Testing Improvements
- Fixed flaky CDN tests using `waitFor` instead of raw `setTimeout`
- Cache-busting test now uses dynamic date calculation instead of hardcoded date
- All 16 unit tests passing reliably

#### Examples
- Added React example in `kaptha-email-editor-core/examples/react/`
- Demonstrates local development workflow using build artifacts
- Clean API usage without window prefix

### Migration Guide

**Before (v2.x):**
```typescript
const editor = window.KapthaEmailEditor.createEditor({ ... });
```

**After (v3.0.0):**
```typescript
const editor = KapthaEmailEditor.createEditor({ ... });
```

### Changed
- Updated all documentation to use cleaner API (removed `window.` prefix)
- Wrapper package automatically handles cache invalidation
- Published to npm as `@actovision/kaptha-email-editor@3.0.0`

## [2.1.0] - 2025-12-06

### Changed
- **Architecture Refactor**: Simplified to framework-agnostic core bundle
  - Renamed core entry point from `vanillaEditor.ts` to `index.ts`
  - Renamed build config from `vite.config.vanilla.ts` to `vite.config.ts`
  - Removed "vanilla" terminology throughout codebase
  - Updated CDN path from `/core/vanilla/` to `/core/embed/`
  - Self-contained bundle with React bundled internally (391KB, 113KB gzipped)

### Removed
- **Code Cleanup**: Removed 30 files (1,783 deletions)
  - Deleted old UMD build system and configuration
  - Removed old API wrapper files
  - Deleted duplicate example applications
  - Removed test HTML files
  - Cleaned up unused build artifacts

### Fixed
- Simplified package.json scripts (`build`, `dev`, `deploy`)
- Updated all workflow references to new CDN path
- Improved terminology consistency across documentation

## [2.0.9] - 2025-12-04

### Fixed
- **React 19 Support**: Fixed CDN bundle compatibility with React 19
  - Resolved "ReactCurrentOwner undefined" error by ensuring pure React 19 build environment
  - Added cache-busting to CDN URLs to force fresh bundle loading after update
  - CDN bundle now built with React 19.2.1 (deduplicated)
  
### Changed
- CDN URLs now include cache-busting timestamp parameter for reliable updates
- Core workspace upgraded to React 19.2.0 as direct dependency

## [2.0.0] - 2025-12-03

### ⚠️ BREAKING CHANGES

This is a major architecture overhaul following industry best practices. The wrapper now uses a framework-agnostic core API with a clean separation between the core editor and framework-specific wrappers.

#### What Changed

1. **API Key Required**: All usage now requires an API key
   - Get your free key at: hello@kaptha.com
   - Format: `kpt_{tier}_ws{workspaceId}_{hash}`
   - Example: `kpt_dev_ws001_demo12345678`

2. **New API Pattern**: Framework-agnostic core with React wrapper
   - Core API: `window.KapthaEmailEditor.createEditor(config)`
   - React wrapper uses core API internally
   - Component renamed: `EmailEditor` → `KapthaEmailEditor`

3. **CDN URLs**:
   - JavaScript: `https://code.kaptha.dev/core/embed/editor.js`
   - CSS: `https://code.kaptha.dev/core/embed/editor.css`

4. **Props Changed**:
   - Removed: `height`, `onExport`, `initialTemplate`, `onSave`, `onChange`
   - Added: `apiKey` (required), `minHeight`, `onReady`, `onDesignChange`, `initialDesign`
   - Use ref methods instead of callbacks for data operations

5. **React Version Compatibility**:
   - Supports both React 18 and React 19
   - Zero version conflicts due to self-contained bundle architecture

#### Migration Guide

**Before (v1.x):**
```tsx
<EmailEditor
  height="600px"
  onSave={(template) => console.log(template)}
  onChange={(components) => console.log(components)}
/>
```

**After (v2.x):**
```tsx
const editorRef = useRef<EditorMethods>(null);

<KapthaEmailEditor
  ref={editorRef}
  apiKey="kpt_dev_ws001_demo12345678"
  minHeight="600px"
  onReady={() => console.log('Ready!')}
  onDesignChange={(design) => console.log(design)}
/>

// Use ref methods for operations
const design = editorRef.current?.saveDesign();
const { html, mjml } = await editorRef.current?.exportHtml();
```

### Added
- API key authentication system
- Framework-agnostic core API
- Self-contained CDN bundle (113KB gzipped)
- Support for React 18 and React 19
- Improved TypeScript types
- Custom blocks support
- Better error handling

### Removed
- Direct React component approach
- Old `onChange` and `onSave` callbacks
- `height` prop (use `minHeight` instead)
- Built-in React dependency (now bundled in core)

### Migration Path

1. Get an API key from hello@kaptha.com
2. Update imports: `EmailEditor` → `KapthaEmailEditor`
3. Add `apiKey` prop
4. Replace callbacks with ref methods
5. Change `height` to `minHeight`
6. Update CDN URLs if using direct integration

## [1.0.0] - 2025-11-15

### Added
- Initial release
- Drag-and-drop email builder
- MJML export
- React 18 support
- Basic component system
- Template selector
- Property editors
