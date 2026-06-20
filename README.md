# Secure Exam Browser

A lightweight, locked-down desktop browser built with [Tauri 2](https://tauri.app/), React 19, and TypeScript. Designed for exam/kiosk scenarios where you need to restrict a user to a specific web page while blocking access to the underlying OS.

## Architecture

The app runs two separate windows:

| Window | Label | Purpose |
|---|---|---|
| **Controller** | `main` | React UI — address bar, navigation controls, fullscreen toggle |
| **Stage** | `stage` | Dedicated webview that loads and displays the target URL |

The Controller communicates with the Stage window exclusively via Tauri commands (Rust ↔ JS IPC). The Stage window is created on first navigation and reused for subsequent requests.

## Features

- **Smart URL input** — accepts full URLs, bare domains (`example.com`), IPv4 addresses (`192.168.1.10:8080`), `localhost`, or plain text (falls back to a Google search)
- **Scheme enforcement** — only `http` and `https` are permitted; any other scheme is blocked in Rust before the navigation fires
- **Fullscreen toggle** — switch the Stage window between windowed and true fullscreen (decorations are removed in fullscreen mode)
- **Close prevention** — in release builds the main window's close button is disabled, keeping the exam session locked
- **Back / Forward / Reload** — standard navigation controls driven through `history.back()`, `history.forward()`, and `location.reload()` evaluated in the Stage webview

## Tech Stack

| Layer | Technology |
|---|---|
| Desktop shell | Tauri 2 |
| Backend / commands | Rust (`url` crate for URL parsing) |
| Frontend | React 19, TypeScript 5.8 |
| Bundler | Vite 7 |
| Package manager | Yarn 1 |

## Prerequisites

- [Rust](https://www.rust-lang.org/tools/install) (stable)
- [Node.js](https://nodejs.org/) 18+
- [Yarn](https://classic.yarnpkg.com/en/docs/install) 1.x
- Tauri system dependencies for your OS — see the [Tauri prerequisites guide](https://tauri.app/start/prerequisites/)

## Getting Started

```bash
# Install JS dependencies
yarn

# Start in development mode (Controller + Stage hot-reload)
yarn tauri dev

# Build a production bundle
yarn tauri build
```

The dev server starts on `http://localhost:1420` for the Controller window.

## Project Structure

```
securebrowser/
├── src/                   # React frontend (Controller UI)
│   └── App.tsx            # Address bar, nav buttons, fullscreen toggle
├── src-tauri/
│   ├── src/
│   │   ├── main.rs        # Tauri commands + window management
│   │   └── lib.rs         # (unused stub from template)
│   ├── capabilities/
│   │   └── default.json   # Tauri permission scopes for the main window
│   └── tauri.conf.json    # App metadata, window config, bundle settings
├── index.html
├── vite.config.ts
└── package.json
```

## Tauri Commands

All commands are exposed to the frontend via `invoke()` from `@tauri-apps/api/core`.

| Command | Parameters | Description |
|---|---|---|
| `stage_nav_to` | `url: string` | Navigate the Stage window to a URL (creates the window if it doesn't exist) |
| `stage_back` | — | Equivalent to `history.back()` in Stage |
| `stage_forward` | — | Equivalent to `history.forward()` in Stage |
| `stage_reload` | — | Equivalent to `location.reload()` in Stage |
| `stage_set_fullscreen` | `full: boolean` | Toggle fullscreen + decorations on the Stage window |

## URL Normalization Rules

Input is processed in this order before being passed to `stage_nav_to`:

1. Already has a scheme (`http://`, `https://`, etc.) → used as-is
2. Matches an IPv4 address (with optional port/path) → prefixed with `http://`
3. Matches `localhost` (with optional port/path) → prefixed with `http://`
4. Matches a hostname with a dot (e.g. `example.com`) → prefixed with `https://`
5. Anything else → treated as a search query: `https://www.google.com/search?q=…`

## Security Notes

- Scheme enforcement happens in Rust — the frontend cannot bypass it by crafting a raw `file://` or `javascript:` URL.
- Close prevention (`api.prevent_close()`) is active only in release builds so development is not interrupted.
- The Stage window has no special capability restrictions beyond the defaults; tighten `capabilities/default.json` if the deployment requires it.
