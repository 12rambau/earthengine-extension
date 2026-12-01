# Release Process

This document describes how to release the Earth Engine VS Code Extension to the VS Code Marketplace and Open VSX.

The release process is automated via [`release-it`](https://github.com/release-it/release-it) locally and a GitHub Actions pipeline triggered by a GitHub Release publication.

## Prerequisites

- A Personal Access Token (PAT) for Azure DevOps with **Marketplace (publish)** scope, stored as a GitHub secret named `VSCE_PAT`
- An Open VSX token with publish access, stored as a GitHub secret named `OVSX_PAT`
- All commits on `main` following the [Conventional Commits](https://conventionalcommits.org) spec (enforced by the `commit-msg` hook)

## Steps

### 1. Run `release-it`

Before releasing, ensure any changes in `manifest/` have been generated with `npm run manifest:generate` and committed alongside `package.json`. `npm run release` runs a read-only `manifest:check` first and refuses stale output.

```bash
npm run release
```

This will:

- Analyse conventional commits since the last tag to determine the version bump (patch / minor / major)
- Prompt for confirmation
- Update `CHANGELOG.md`
- Bump `version` in `package.json`
- Create a commit `chore(release): vx.y.z`
- Create a git tag `vx.y.z`
- Push the commit and tag to GitHub

### 2. Create the GitHub Release

1. Go to **GitHub → Releases → Draft a new release**
2. Select the tag just pushed (e.g. `v0.2.0`)
3. Click **Generate release notes** — PR titles are pulled automatically
4. Check **Set as pre-release** if this is a beta
5. Click **Publish release**

### 3. CI publishes automatically

Publishing the GitHub Release triggers the `.github/workflows/release.yml` pipeline which:

- Builds the `.vsix` (with `--pre-release` flag if the GitHub Release is marked as pre-release)
- Publishes to the VS Code Marketplace using the `VSCE_PAT` secret
- Publishes to Open VSX using the `OVSX_PAT` secret

No manual `vsce`/`ovsx` command is needed.

The release workflow checks that the tracked manifest matches `manifest/` before packaging. The existing `vscode:prepublish` hook runs the production build, which assembles the manifest again before bundling. Both development and published extensions use the same complete root `package.json`; fragment sources and their generator are excluded from the VSIX.

Version remains owned by the root `package.json`. The existing release hook updates `package-lock.json`, the README badge, and the Python package version. Extension-declaration changes alone require no lockfile update, and the manifest generator never writes the lockfile.

---

## Renewing the VSCE_PAT

The PAT expires after 1 year. To renew:

1. Go to [dev.azure.com](https://dev.azure.com) → your account → **Personal access tokens**
2. Create a new token: **Organization: All**, **Scope: Marketplace → Manage**
3. Update the secret in **GitHub → Settings → Secrets → Actions → `VSCE_PAT`**

## Versioning policy

`release-it` determines the bump automatically from conventional commit types. For reference:

| Commit type                    | Version bump      |
| ------------------------------ | ----------------- |
| `fix:`                         | patch             |
| `feat:`                        | minor             |
| `feat!:` or `BREAKING CHANGE:` | major             |
| `chore:`, `docs:`, `style:`    | none (no release) |
