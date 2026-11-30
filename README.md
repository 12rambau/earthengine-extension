<div align="center">

<img src="resources/icon.png" alt="Earth Engine for VS Code" width="128" />

# Earth Engine for VS Code

**Google Earth Engine directly inside your editor.**

[![VS Code Marketplace](https://img.shields.io/badge/VS%20Code%20Marketplace-v0.16.0-007ACC?style=flat-square&logoColor=white&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzAwN0FDQyIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMTYuOTI3IDIzLjk2OGExLjUxIDEuNTEgMCAwIDAgMS4yMDYtLjA0Nmw1LjAwNi0yLjQwOWExLjUyIDEuNTIgMCAwIDAgLjg2MS0xLjM3VjMuODFhMS41MiAxLjUyIDAgMCAwLS44Ni0xLjM3TDE4LjEzMi4wMzJhMS41MSAxLjUxIDAgMCAwLTEuNzI3LjI5NEw2LjgyMiA5LjA2OSAyLjY0OCA1LjlhMS4wMSAxLjAxIDAgMCAwLTEuMjkzLjA1OEwuMDE1IDcuMTc1YTEuMDEzIDEuMDEzIDAgMCAwIDAgMS40OTlsMy42MiAzLjMwMy0zLjYyIDMuMzAzYTEuMDE0IDEuMDE0IDAgMCAwIC4wMDEgMS40OThsMS4zMzkgMS4yMThhMS4wMSAxLjAxIDAgMCAwIDEuMjkzLjA1N2w0LjE3NC0zLjE2OCA5LjU4NCA4Ljc0M2ExLjUgMS41IDAgMCAwIC41MjEuMzRabS45OTgtMTcuNTExLTcuMjcyIDUuNTIgNy4yNzIgNS41MnoiLz48L3N2Zz4=)](https://marketplace.visualstudio.com/items?itemName=12rambau.earthengine)
[![Open VSX](https://img.shields.io/open-vsx/v/12rambau/earthengine?style=flat-square&label=Open%20VSX&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDYgMTMzIj4KICA8cGF0aCBkPSJNMzAgNDQuMkw1Mi42IDVINy4zek00LjYgODguNWg0NS4zTDI3LjIgNDkuNHptNTEgMGwyMi42IDM5LjIgMjIuNi0zOS4yeiIgZmlsbD0iI2MxNjBlZiIvPgogIDxwYXRoIGQ9Ik01Mi42IDVMMzAgNDQuMmg0NS4yek0yNy4yIDQ5LjRsMjIuNyAzOS4xIDIyLjYtMzkuMXptNTEgMEw1NS42IDg4LjVoNDUuMnoiIGZpbGw9IiNhNjBlZTUiLz4KPC9zdmc+)](https://open-vsx.org/extension/12rambau/earthengine)
[![Documentation](https://img.shields.io/badge/docs-online-339933?style=flat-square&logo=github&logoColor=white)](https://12rambau.github.io/earthengine-extension/)

[![License](https://img.shields.io/github/license/12rambau/earthengine-extension?style=flat-square&logo=apache&logoColor=white)](https://github.com/12rambau/earthengine-extension/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.125+-007ACC?style=flat-square&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMTYuOTI3IDIzLjk2OGExLjUxIDEuNTEgMCAwIDAgMS4yMDYtLjA0Nmw1LjAwNi0yLjQwOWExLjUyIDEuNTIgMCAwIDAgLjg2MS0xLjM3VjMuODFhMS41MiAxLjUyIDAgMCAwLS44Ni0xLjM3TDE4LjEzMi4wMzJhMS41MSAxLjUxIDAgMCAwLTEuNzI3LjI5NEw2LjgyMiA5LjA2OSAyLjY0OCA1LjlhMS4wMSAxLjAxIDAgMCAwLTEuMjkzLjA1OEwuMDE1IDcuMTc1YTEuMDEzIDEuMDEzIDAgMCAwIDAgMS40OTlsMy42MiAzLjMwMy0zLjYyIDMuMzAzYTEuMDE0IDEuMDE0IDAgMCAwIC4wMDEgMS40OThsMS4zMzkgMS4yMThhMS4wMSAxLjAxIDAgMCAwIDEuMjkzLjA1N2w0LjE3NC0zLjE2OCA5LjU4NCA4Ljc0M2ExLjUgMS41IDAgMCAwIC41MjEuMzRabS45OTgtMTcuNTExLTcuMjcyIDUuNTIgNy4yNzIgNS41MnoiLz48L3N2Zz4=)](https://code.visualstudio.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Earth Engine](https://img.shields.io/badge/Earth%20Engine-REST%20API%20v1-4285F4?style=flat-square&logo=googleearthengine&logoColor=white)](https://developers.google.com/earth-engine)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?style=flat-square&logo=conventionalcommits&logoColor=white)](https://conventionalcommits.org)
[![code style: prettier](https://img.shields.io/badge/code%20style-prettier-F7B93E?style=flat-square&logo=prettier&logoColor=white)](https://prettier.io)
[![ESLint](https://img.shields.io/badge/linter-ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white)](https://eslint.org)

</div>

---

Bring the power of [Google Earth Engine](https://earthengine.google.com/) into VS Code. Browse your assets, monitor tasks, explore the STAC dataset catalog, search API docs, and visualize geospatial data on an interactive map — all without leaving your editor.

## Features

- 🔐 **Profiles** — Google OAuth or service-account key; multiple profiles, one-click switch
- 🗂️ **Asset Browser** — lazy-loaded tree, preview panels, asset manager, copy ID, new folder
- ✅ **Task Monitor** — export & import task panels, auto-refresh, cancel from sidebar
- 🌍 **Dataset Catalog** — full STAC catalog with Google, Publisher, and Community tiers
- 📖 **API Docs** — searchable offline `ee.*` reference with argument types
- 🗺️ **Interactive Map** — Leaflet map panel with layer manager and Python bridge

For full documentation visit [12rambau.github.io/earthengine-extension](https://12rambau.github.io/earthengine-extension/).

## Requirements

- VS Code 1.125+, a [Google Earth Engine](https://signup.earthengine.google.com/) account, and a GCP project with the Earth Engine API enabled.

## Development

```bash
npx tsc --noEmit   # type-check
node esbuild.js    # build
# F5 → Extension Development Host
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full dev-container setup and contribution guide.

---

<div align="center">

Made with ❤️ for the Earth Engine community

</div>
