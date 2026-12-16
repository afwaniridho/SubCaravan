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

## Translating the extension

The English catalog in `public/_locales/en/messages.json` defines the message keys. In Automatic mode Chrome selects the catalog using its display language and falls back to English. An explicit language choice loads the corresponding bundled catalog in each extension page and the worker. Add each language’s native name and BCP 47 tag to `src/lib/languages.ts` for the selector. Each catalog’s `languageTag` identifies the selected language for number and date formatting, plural rules, and text direction. For example, the `pt_BR` folder uses `pt-BR`.

- Add a complete message to every catalog and call `t('key', ...values)` from `src/lib/i18n.ts`. Include titles, accessible labels, errors, and notifications.
- Give substitutions meaningful names such as `$ACCOUNT$`. Translators can move them anywhere in the sentence while keeping the same mapping to `$1`, `$2`, and so on. Use `channelCount(count)` for channel counts and `isolate(name)` for names embedded in a message.
- YouTube’s main-world script returns an error key and optional argument. Translate the error in the extension context. Keep storage keys, API values, and machine-readable file fields stable across languages.
- Run `pnpm test` to check all catalogs and substitutions. Load the built extension in a browser with Spanish or Arabic as its display language. Check the welcome page, a narrow side panel, and the workspace. Switch languages in Settings and verify that open pages, the toolbar tooltip, transfer progress, and notifications update. Confirm that Arabic reads right to left and Automatic restores the browser language or English fallback.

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
