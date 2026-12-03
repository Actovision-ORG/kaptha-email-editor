# Contributing to Kaptha Email Editor

Thanks for your interest in contributing! Bug reports, fixes, features, docs and
examples are all welcome. By participating you agree to follow the
[Code of Conduct](./CODE_OF_CONDUCT.md).

## Setup

Requires Node.js 24+ and npm 11+.

```bash
git clone https://github.com/Actovision-ORG/kaptha-email-editor.git
cd kaptha-email-editor
npm install
npm run build
```

To work on the editor with a live app, run the React demo against your local build:

```bash
npm run dev                 # rebuild the package on change (tsup --watch)
cd demo/react && npm install && npm run dev   # in a second terminal
```

## Project layout

```
src/
  index.tsx        React component (package entry ".")
  vanilla.ts       Framework-agnostic createEditor() (entry "./vanilla" and the <script> build)
  core/            Types, MJML conversion, templates, sanitizing, variables (no UI)
  react/           Editor UI: canvas, toolbar, property editor, modals, renderers
tests/             Jest unit tests (jsdom)
demo/              React, Next.js, Vue and Svelte example apps (React has the Cypress e2e suite)
scripts/           Package check and third-party notice generation
```

The editor makes no network requests of its own. Please keep it that way: no
analytics, API calls or remote assets loaded at runtime.

## Checks

Run these before opening a pull request. CI runs all of them.

| Command                  | What it does                                                        |
| ------------------------ | ------------------------------------------------------------------- |
| `npm run typecheck`      | TypeScript, no emit                                                 |
| `npm test`               | Jest unit tests                                                     |
| `npm run build`          | ESM, CJS, types, `<script>` build, stylesheet and license notices   |
| `npm run check:package`  | Packs the tarball, installs it in a fresh project, checks every export resolves at runtime and in TypeScript |
| `npm run test:e2e`       | Builds, then runs the Cypress suite in `demo/react` (run `npm install` in `demo/react` first) |

CI also runs the unit tests against React 19 and builds the Next.js, Vue and Svelte demos.

## Making changes

1. Create a branch: `git checkout -b fix/short-description`.
2. Make your change and add or update tests. UI behaviour usually belongs in the
   Cypress suite (`demo/react/cypress/e2e`); logic in `tests/`.
3. Update the docs (`README.md`, demo READMEs) if you change public behaviour.
4. Add a line under **Unreleased** in [CHANGELOG.md](./CHANGELOG.md).
5. Open a pull request with a clear description of what changed and why.

### Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):
`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, `ci:`. Mark breaking changes
with `!` (for example `feat!: rename prop`) and explain them in the commit body.

### Code style

- TypeScript for all source code; add JSDoc to public APIs.
- Follow the patterns in the surrounding code.
- Use the logger (`log.debug(...)` from `src/core`) instead of `console.log`.
  It is quiet by default, so library users don't get console noise.

## Releases

Maintainers release from an up-to-date `main`:

1. In [CHANGELOG.md](./CHANGELOG.md), move the **Unreleased** entries under a new
   `## [x.y.z] - YYYY-MM-DD` heading and commit.
2. Bump the version and push the tag:

   ```bash
   npm version <major|minor|patch>   # or e.g. 4.1.0-beta.1
   git push --follow-tags
   ```

The [release workflow](./.github/workflows/release.yml) re-runs the checks and publishes
to npm with provenance. Prerelease versions are published under the `next` tag.

## Reporting issues

- **Bugs**: steps to reproduce, expected vs actual behaviour, browser and framework
  versions, and a minimal design JSON or code sample if possible.
- **Feature requests**: the use case, your proposed solution, and alternatives you considered.
- **Security vulnerabilities**: please don't open a public issue; see [SECURITY.md](./SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](./LICENSE).
