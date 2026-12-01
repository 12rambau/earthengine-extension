# Extension Manifest Sources

These JSON files are the source of truth for the generated `activationEvents` and `contributes` sections in the root `package.json`.

| Source                          | Manifest field                                       |
| ------------------------------- | ---------------------------------------------------- |
| `activationEvents.json`         | `activationEvents`                                   |
| `icons.json`                    | `contributes.icons`                                  |
| `configuration.json`            | `contributes.configuration`                          |
| `viewsContainers.json`          | `contributes.viewsContainers`                        |
| `views.json`                    | `contributes.views`                                  |
| `commands/index.json`           | Ordered filenames of command groups                  |
| `commands/*.json`               | Grouped `contributes.commands` entries               |
| `languageModelTools/index.json` | Ordered filenames of language model tool definitions |
| `languageModelTools/*.json`     | Individual `contributes.languageModelTools` entries  |
| `chatSkills.json`               | `contributes.chatSkills`                             |
| `menus.json`                    | `contributes.menus`                                  |

Run `npm run manifest:generate` after edits and commit the generated root manifest with its sources. `npm run manifest:check` detects stale output without writing. Build/watch and F5 flows generate automatically, but contribution changes require restarting the Extension Development Host.

Command groups follow the owning WebView editor/domain: `assets.json`, `map.json`, `tasks.json`, and `dataset.json`. Dataset includes its catalog sidebar and detail WebViews; tasks includes its sidebar, panel views, and editor. `profiles.json` and `docs.json` are sidebar-only groups without corresponding WebView editors. Sidebar actions belonging to an editor stay in that editor's group. Add future editor actions to their owning group, not a new catch-all file.

Array order is preserved within each command group, and `commands/index.json` determines group order. To add a group, create its JSON array and list the filename in that index. To add a tool, create its JSON object and list it in `languageModelTools/index.json`. Missing, unlisted, or duplicate indexed files fail generation. Duplicate command IDs across groups, tool names/references, view IDs, and undeclared `earthengine.*` menu command references also fail generation. This is a structural/consistency check, not a replacement for VS Code's full contribution schema validation.

To support a new contribution point, explicitly add it to `contributionKeys` in `scripts/generateManifest.js` with the appropriate shape validation and source file. Do not add it directly to the generated root section: unsupported sections fail generation rather than being silently lost. Top-level identity, npm scripts, version, engines, and dependencies remain root-owned; the lockfile stays managed by npm.
