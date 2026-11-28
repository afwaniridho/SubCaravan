<div align="center">
  <img src="public/icons/icon-128.png" alt="SubCaravan logo" width="88" height="88" />
  <h1>SubCaravan</h1>
  <p><strong>Move, back up, diff, and manage YouTube subscriptions across accounts — fast, private, and zero API setup.</strong></p>

  <p>
    <a href="https://github.com/afwaniridho/subcaravan/actions/workflows/ci.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/afwaniridho/subcaravan/ci.yml?branch=main&label=CI&style=flat-square" alt="CI Status" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="MIT License" />
    </a>
    <img src="https://img.shields.io/badge/Manifest-V3-emerald.svg?style=flat-square" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/Browsers-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20Firefox-orange.svg?style=flat-square" alt="Supported Browsers" />
    <img src="https://img.shields.io/badge/Stack-WXT%20%C2%B7%20React%2019%20%C2%B7%20TypeScript%20%C2%B7%20Tailwind%20v4-111827.svg?style=flat-square" alt="Tech Stack" />
  </p>
</div>

---

**SubCaravan** is a modern, local-first Manifest V3 browser extension for **YouTube subscription migration, backup, and cleanup**. Built from the ground up with **WXT, React 19, TypeScript, and Tailwind CSS v4**, it replaces brittle DOM scrapers and tedious Google Cloud Console OAuth setups with a durable background queue, non-destructive Smart Diff, Brand Account detection, and universal Google Takeout / OPML support.

## Screenshots

<table>
  <tr>
    <td align="center" width="66%">
      <img src="docs/assets/workspace-light.png" alt="SubCaravan Full Workspace — Curate and Smart Diff (Light Mode)" />
      <br />
      <sub><strong>Full Workspace (Light):</strong> Searchable virtualized channel curation &amp; non-destructive Smart Diff</sub>
    </td>
    <td align="center" width="34%">
      <img src="docs/assets/sidepanel-light.png" alt="SubCaravan Side Panel — Capture and Takeout Import" />
      <br />
      <sub><strong>Side Panel:</strong> One-click account capture &amp; localized Takeout importer</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/assets/workspace-dark.png" alt="SubCaravan Full Workspace — Live Background Queue (Dark Mode)" />
      <br />
      <sub><strong>Full Workspace (Dark):</strong> Durable background transfer monitor with adaptive pacing &amp; tabular progress</sub>
    </td>
  </tr>
</table>

---

## Why SubCaravan?

YouTube offers no native way to transfer subscriptions between personal accounts, work accounts, or Brand Accounts—and Google Takeout only exports a static CSV. Most existing tools break on non-English YouTube layouts, silently truncate above 100 channels, abort if you switch tabs or close a popup, or force you to configure your own Google Cloud OAuth credentials.

| Capability | Typical Scripts &amp; Scrapers | **SubCaravan** |
| :--- | :--- | :--- |
| **Setup Friction** | Often requires Google Cloud API keys &amp; OAuth consent screens | **Zero setup** — works immediately with your signed-in YouTube tab |
| **YouTube Languages** | Breaks outside English (US) | **100% language-independent** (supports every YouTube UI language) |
| **Large Channel Lists** | Truncates at ~100 without manual scrolling | **Paginates all 1,000+ subscriptions** in seconds; 60fps virtualized list |
| **Brand Accounts** | Easy to target the wrong channel | **Detects active channel &amp; Brand Account** (`X-Goog-PageId`) automatically |
| **Google Takeout Import** | Fails on localized folders or needs API keys for `UC...` IDs | **Locale-agnostic `.zip`, `.csv`, `.json`, `.opml` &amp; pasted URLs** |
| **Smart Diff &amp; Curation** | Raw comma-separated text box | **Search, filter, compare against target, and select only new channels** |
| **Rate-Limit Resilience** | Fails silently or aborts mid-run | **Adaptive jittered pacing, 429 auto-pause &amp; multi-day resume** |
| **Notification Bells** | Ignored | **Mirror source bell or set All / Personalized / None** |
| **Safety &amp; Recovery** | No undo; error details vanish | **Auto Pre-Unsubscribe Backup snapshot + persistent CSV error reports + 1-click Retry** |
| **Privacy** | Varies; some send tokens to servers | **100% local in browser** — zero telemetry, zero external servers |

---

## Key Features

- **Instant Full Account Capture:** Fetches all subscriptions from your active YouTube session in seconds with avatars, `@handle`s, `UC...` IDs, and current notification bell status—plus a language-agnostic structural DOM fallback.
- **Universal Import & Export:** Drag and drop any Google Takeout `.zip` (works regardless of your Google account language), `.csv`, `.json`, `.opml`, or pasted channel links. Export any snapshot to **CSV**, **JSON**, or RSS-ready **OPML** (`feeds/videos.xml?channel_id=...`).
- **Non-Destructive Smart Diff:** Compare any captured or imported list against your active destination account to skip already-subscribed channels without mutating your saved snapshot.
- **Persistent Side Panel + Full Workspace:** Runs inside Chrome's Side Panel (`side_panel`) and Firefox's Sidebar (`sidebar_action`), or expands into a wide full-tab Workspace—no popup focus-loss aborts on macOS or Linux.
- **Durable MV3 Background Queue:** Survives tab switches and service-worker suspends via `chrome.storage.local` + `chrome.alarms` watchdogs, updating the toolbar badge (`42/120`) and sending desktop notifications when finished.
- **Adaptive Rate-Limit Protection:** Choose **Safe** (`1.8–3.5s` jitter + batch cooldowns), **Balanced**, or **Custom** delays. If YouTube's daily subscribe cap (~75/day) triggers, SubCaravan pauses automatically, saves remaining channels, and schedules a cooldown reminder.
- **Safe Bulk Unsubscribe:** Requires explicit `<dialog>` confirmation and automatically saves a **Pre-Unsubscribe Backup** snapshot before removing any channel.
- **Adaptive Apple-Inspired UI:** Native `light-dark()` color schemes (`System`, `Light`, `Dark`), tabular numerals, accessible native controls, and reduced-motion support.

---

## Quick Start

### Option 1: Build & Load Locally (Recommended)

**Prerequisites:** [Node.js 22+](https://nodejs.org/) and [pnpm 10+](https://pnpm.io/)

```bash
git clone https://github.com/afwaniridho/subcaravan.git
cd subcaravan
pnpm install
pnpm run build          # Builds Chrome / Edge / Brave MV3 -> dist/chrome-mv3
pnpm run build:firefox  # Builds Firefox MV3               -> dist/firefox-mv3
```

#### Chrome / Edge / Brave
1. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select `subcaravan/dist/chrome-mv3`.
4. Open [youtube.com](https://www.youtube.com), sign in to your account, and click the **SubCaravan** toolbar icon.

#### Firefox
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select `subcaravan/dist/firefox-mv3/manifest.json`.

---

## How It Works (Architecture)

```mermaid
flowchart TD
    UI["Side Panel / Full Workspace UI (React 19 + Virtualized List)"]
    SW["MV3 Service Worker (Durable Job State Machine + chrome.alarms)"]
    Store["Local Storage (chrome.storage.local: Snapshots, Queue, History)"]
    Bridge["Isolated Content Bridge (https://www.youtube.com/*)"]
    Main["Tier 1: Same-Origin InnerTube Adapter (youtubei/v1 + SAPISIDHASH)"]
    DOM["Tier 2: Language-Agnostic Structural DOM Fallback"]

    UI <-->|"Runtime Messages + Storage Reactivity"| SW
    SW <-->|"Persist Per-Item Status & Backups"| Store
    SW -->|"Dispatch Batched Jobs"| Bridge
    Bridge --> Main
    Main -.->|"Auto-Fallback on Schema Change"| DOM
```

### Project Structure

```text
subcaravan/
├── entrypoints/
│   ├── background.ts              # MV3 service worker, alarms, badges, notifications
│   ├── youtube-main.content.ts    # MAIN-world same-origin youtubei/v1 adapter
│   ├── youtube-bridge.content.ts  # ISOLATED bridge + structural DOM fallback
│   ├── sidepanel/                 # Chrome Side Panel / Firefox Sidebar entrypoint
│   └── workspace/                 # Full-tab workspace entrypoint
├── src/
│   ├── components/
│   │   ├── AppShell.tsx           # Shell, active Brand Account banner, navigation
│   │   ├── migrate/               # CaptureStep, CurateStep, RunStep, ReportStep
│   │   ├── SnapshotsView.tsx      # Local snapshot vault + CSV/JSON/OPML export
│   │   ├── HistoryView.tsx        # Persistent run logs + 1-click Retry Failed
│   │   └── SettingsView.tsx       # Appearance, pacing defaults, privacy controls
│   └── lib/
│       ├── diff.ts                # Non-destructive channel diff & deduplication
│       ├── importExport.ts        # Localized Takeout ZIP, CSV, JSON, OPML parsers
│       ├── jobEngine.ts           # Exact-index durable queue & rate-limit state machine
│       ├── storage.ts             # Typed chrome.storage.local repository
│       └── youtube/               # SAPISIDHASH auth, InnerTube parser, DOM fallback
├── tests/                         # Vitest unit test suites
├── scripts/generate-icons.mjs     # Deterministic RGBA icon generator
└── CHROMEWEBSTORE.md              # Store listing & permissions justification template
```

---

## Privacy & Permissions

SubCaravan never collects analytics, never runs remote scripts, and never transmits data off your device.

| Permission | Why It Is Needed |
| :--- | :--- |
| `storage` | Saves your local subscription snapshots, queue progress, history reports, and settings on your device. |
| `tabs` | Finds your open YouTube tab to read/update subscriptions or opens YouTube/Workspace when requested. |
| `alarms` | Keeps multi-batch transfers resilient across service-worker suspends and fires rate-limit cooldown reminders. |
| `notifications` | Alerts you when a background transfer finishes or pauses for a YouTube rate-limit cooldown. |
| `sidePanel` | Opens SubCaravan in Chrome's persistent Side Panel alongside YouTube. |
| `https://www.youtube.com/*` | Enables same-origin collection and subscribe/unsubscribe/bell actions from your active YouTube session. |

See [SECURITY.md](SECURITY.md) for full details and vulnerability reporting.

---

## Development & Scripts

```bash
pnpm run dev           # Start Chrome MV3 dev mode with HMR
pnpm run dev:firefox   # Start Firefox MV3 dev mode with HMR
pnpm run lint          # Run Biome lint & format checks
pnpm run typecheck     # Run strict TypeScript checking
pnpm test              # Run Vitest unit tests
pnpm run zip           # Package production Chrome ZIP for distribution
pnpm run zip:firefox   # Package production Firefox ZIP for distribution
```

---

## Roadmap

- **v1.0 (Current):** Full subscription capture, Brand Account detection, localized Takeout `.zip`/`.csv`/`.json`/`.opml` import & export, Smart Diff, notification bell sync, adaptive pacing & multi-day resume, safe bulk unsubscribe, persistent run reports, Chrome & Firefox MV3 builds.
- **v1.5:** Created & saved playlist transfer across accounts, cross-account sync mode, and shareable curated channel packs.
- **v2.0:** Local Google Takeout watch-history archive explorer & algorithm-seeding playlist builder.

---

## Contributing & License

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request.

Released under the [MIT License](LICENSE).
