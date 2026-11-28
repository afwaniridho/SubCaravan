# Contributing to SubCaravan

Thank you for helping make **SubCaravan** better! Contributions of bug fixes, parser improvements, tests, accessibility enhancements, and documentation are warmly welcome.

## Development Setup

### Prerequisites
- **Node.js** `22+`
- **pnpm** `10+`
- Chrome/Chromium/Edge/Brave or Firefox for testing unpacked builds

### Install & Run
```bash
git clone https://github.com/afwaniridho/subcaravan.git
cd subcaravan
pnpm install
pnpm run dev          # Chrome MV3 HMR dev build -> dist/chrome-mv3
pnpm run dev:firefox  # Firefox MV3 HMR dev build -> dist/firefox-mv3
```

To load the extension manually in Chrome:
1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select `dist/chrome-mv3`.

## Architecture Overview

- `entrypoints/` — WXT Manifest V3 entrypoints:
  - `background.ts`: Service worker managing durable queue execution, `chrome.alarms`, badges, and notifications.
  - `youtube-main.content.ts`: Main-world content script calling same-origin `youtubei/v1` endpoints using `SAPISIDHASH` and active Brand Account headers.
  - `youtube-bridge.content.ts`: Isolated-world bridge + structural DOM fallback.
  - `sidepanel/` & `workspace/`: Persistent Side Panel and Full-Tab Workspace UIs.
- `src/lib/` — Pure TypeScript domain modules (`diff.ts`, `importExport.ts`, `jobEngine.ts`, `storage.ts`, `youtube/auth.ts`, `youtube/innertubeParser.ts`).
- `src/components/` — Modular React 19 UI components (`AppShell`, `MigrateView` + `migrate/*`, `SnapshotsView`, `HistoryView`, `SettingsView`, `ConfirmDialog`).
- `tests/` — Vitest unit tests covering pure logic and state transitions.

## Quality Checks

Run all checks locally before opening a pull request:

```bash
pnpm run lint
pnpm run typecheck
pnpm test
pnpm run build
pnpm run build:firefox
```

## Pull Request Guidelines

1. Keep changes focused and add unit tests in `tests/` for parsing, diffing, or queue state changes.
2. Never add external network calls, telemetry, or third-party tracking. SubCaravan is strictly local-first.
3. Ensure `pnpm run lint`, `pnpm run typecheck`, `pnpm test`, and both browser builds pass cleanly.
