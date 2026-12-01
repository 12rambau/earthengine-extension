# Contributing

Thank you for your interest in contributing to the Earth Engine VS Code Extension.

## Prerequisites

- [VS Code](https://code.visualstudio.com/)
- [Docker](https://www.docker.com/) (running)
- [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

## Development Setup

1. Fork and clone the repository
2. Open the folder in VS Code and reopen in the Dev Container when prompted
3. The container automatically runs `npm install` — no manual step needed
4. Press `F5` to launch an **Extension Development Host** window with the extension loaded

The default build task (`Ctrl+Shift+B`) generates the extension manifest first, then runs `watch:esbuild` and `watch:tsc` in parallel for live compilation. The esbuild watcher also regenerates the manifest when its source fragments change.

## Extension Manifest

The root `package.json` remains the complete, tracked manifest used by npm and VS Code. Its `activationEvents` and `contributes` sections are generated from [`manifest/`](manifest/README.md); do not edit those two sections directly.

Edit commands, menus, settings, views, and tool declarations in their corresponding JSON fragments. Commands are grouped by their owning WebView editor/domain in `manifest/commands/`, with sidebar-only groups for profiles and documentation. `manifest/commands/index.json` lists command groups in assembly order. Each language model tool has its own file, listed in `manifest/languageModelTools/index.json` in display order. Register command/tool handlers in TypeScript as before: splitting the manifest does not automatically register handlers or expose commands to an LLM.

After changing fragments, run:

```bash
npm run manifest:generate
npm run manifest:check
```

Commit the fragment changes and generated `package.json` together. The check is read-only and fails if output is stale or declarations are invalid. CI runs it before builds can regenerate the output. Direct esbuild builds, production packaging, and the test suite's existing pretest build generate the manifest automatically. For manifest-only development, `npm run manifest:watch` runs a standalone watcher. Restart the Extension Development Host after changing declarations; VS Code does not hot-reload contributions.

Keep dependencies, scripts, version, engines, and other top-level metadata in the root `package.json`. The generator does not modify them. Fragment changes require no `package-lock.json` update: the lockfile records dependency resolution, not extension contributions. Never hand-edit it; use npm for dependency changes. Releases continue to synchronize the root package version and lockfile using the existing release process. The generator needs no additional dependencies.

## Project Architecture

The extension follows a strict OOP structure:

- Every sidebar panel is a **`SidebarSection`** subclass (`src/sidebar/`)
- Every editor panel is an **`EditorPanel`** subclass (`src/editor/`)
- Shared HTTP utilities live in `src/shared/httpClient.ts`
- Shared WebView utilities live in `src/shared/webviewUtils.ts`

Do **not** add free-floating command registrations in `extension.ts` — create or extend a Section class instead.

### Adding a sidebar section

1. Create `src/sidebar/{name}/{name}Section.ts` extending `SidebarSection`
2. Create the tree data provider in the same folder
3. Export from `src/sidebar/{name}/index.ts`
4. Register in `src/extension.ts` `activate()`
5. Add view ID to `manifest/views.json` under `earthengine`
6. Add commands to their owning editor/domain file in `manifest/commands/` (or a new sidebar-only group when there is no corresponding editor), add menu entries to `manifest/menus.json`, then run `npm run manifest:generate`

## Coding Conventions

- **Imports**: always use `.js` extensions in import paths (required by ESM)
- **Icons**: VS Code ThemeIcon codicons in tree views, inline SVG in WebViews — no emojis
- **Colors**: use `ThemeColor` tokens, never hardcoded hex values
- **Comments**: `/** @module */` header on new files, `// ── Section ──` separators in long files, JSDoc on public APIs
- **Lazy loading**: tree views return spinner placeholders immediately and load in background — see `assetsTreeDataProvider.ts` for the canonical pattern
- **Pagination**: server-side (`pageToken`) for large collections, not client-side

## Scripts

| Command                     | Description                                             |
| --------------------------- | ------------------------------------------------------- |
| `npm run compile`           | Full build (type-check + lint + esbuild)                |
| `npm run check-types`       | TypeScript type-check only (`tsc --noEmit`)             |
| `npm run lint`              | ESLint on `src/`                                        |
| `npm run test`              | Run the test suite                                      |
| `npm run package`           | Production build (used before publishing)               |
| `npm run manifest:generate` | Assemble extension declarations into `package.json`     |
| `npm run manifest:check`    | Validate declarations and detect stale generated output |
| `npm run manifest:watch`    | Regenerate the manifest when fragments change           |

Always run `npm run check-types` before opening a pull request.

## Pull Request Guidelines

- Keep PRs focused — one feature or fix per PR
- Validate JSON structure in `package.json` after any edits (orphan fragments are a recurring issue)
- Update `CHANGELOG.md` under `[Unreleased]` with a short description of your change
- Ensure `npm run compile` passes with no errors before requesting review
