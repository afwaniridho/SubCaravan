<div align="center">
  <img src="public/icons/icon-128.png" alt="SubCaravan logo" width="88" height="88" />
  <h1>SubCaravan</h1>
  <p><strong>Transfer, export, back up, and bulk unsubscribe YouTube™ subscriptions across accounts — fast, 100% local, and zero API setup.</strong></p>

  <p>
    <a href="https://chromewebstore.google.com/detail/subcaravan/nlckeoeiajekbeioojdnihcmleilejjl">
      <img src="https://img.shields.io/badge/Chrome%20Web%20Store-Install%20Free-D91B42?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Install SubCaravan from Chrome Web Store" />
    </a>
    <a href="https://github.com/afwaniridho/subcaravan/releases">
      <img src="https://img.shields.io/badge/Edge%20%26%20Firefox-Download%20ZIP-111214?style=for-the-badge&logo=github&logoColor=white" alt="Download Chromium and Firefox Releases" />
    </a>
  </p>

  <p>
    <a href="https://chromewebstore.google.com/detail/subcaravan/nlckeoeiajekbeioojdnihcmleilejjl">
      <img src="https://img.shields.io/chrome-web-store/v/nlckeoeiajekbeioojdnihcmleilejjl?label=Chrome%20Web%20Store&style=flat-square&color=D91B42" alt="Chrome Web Store Version" />
    </a>
    <a href="https://chromewebstore.google.com/detail/subcaravan/nlckeoeiajekbeioojdnihcmleilejjl">
      <img src="https://img.shields.io/chrome-web-store/users/nlckeoeiajekbeioojdnihcmleilejjl?style=flat-square&color=0F8A5F" alt="Chrome Web Store Users" />
    </a>
    <a href="https://chromewebstore.google.com/detail/subcaravan/nlckeoeiajekbeioojdnihcmleilejjl/reviews">
      <img src="https://img.shields.io/chrome-web-store/rating/nlckeoeiajekbeioojdnihcmleilejjl?style=flat-square&color=F59E0B" alt="Chrome Web Store Rating" />
    </a>
    <a href="https://github.com/afwaniridho/subcaravan/actions/workflows/ci.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/afwaniridho/subcaravan/ci.yml?branch=main&label=CI&style=flat-square" alt="CI Status" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="MIT License" />
    </a>
    <img src="https://img.shields.io/badge/Privacy-100%25%20Local-0F8A5F.svg?style=flat-square" alt="100% Local Privacy" />
  </p>

  <p>
    <a href="https://afwaniridho.github.io/SubCaravan/">Website</a> &middot;
    <a href="#quick-start">Install</a> &middot;
    <a href="#why-subcaravan">Why SubCaravan</a> &middot;
    <a href="#faq">FAQ</a> &middot;
    <a href="PRIVACY.md">Privacy Policy</a> &middot;
    <a href="CHANGELOG.md">Changelog</a>
  </p>
</div>

---

**SubCaravan** is a free, open-source, 100% local-first Manifest V3 browser extension for **YouTube™ subscription transfer, backup, export, and bulk cleanup**. Move subscriptions between Personal Accounts, work accounts, and Brand Accounts; import any Google Takeout `.zip` or `subscriptions.csv` in any language; export portable CSV, JSON, or RSS-ready OPML feeds (for RSS readers, NewPipe, and Grayjay); or bulk unsubscribe safely with automatic backup snapshots — all inside your browser with zero API keys or external servers.

<p align="center">
  <img src="docs/assets/hero-smart-diff.png" alt="SubCaravan Workspace — Transfer YouTube subscriptions across accounts with Smart Diff" width="100%" />
</p>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/feature-takeout-opml.png" alt="SubCaravan Side Panel — Localized Google Takeout ZIP and OPML Importer" />
      <br />
      <sub><strong>Takeout &amp; OPML:</strong> Drop localized Google Takeout <code>.zip</code> / <code>.csv</code> archives or export RSS OPML feeds</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/feature-background-queue.png" alt="SubCaravan Workspace Dark Mode — Adaptive Background Queue" />
      <br />
      <sub><strong>Adaptive Background Queue:</strong> Safe rate-limit pacing, auto-pause &amp; multi-day resume</sub>
    </td>
  </tr>
</table>

---

## Quick Start

### Option 1: Install from the Chrome Web Store (Recommended)

Works on **Google Chrome**, **Microsoft Edge**, **Brave**, **Arc**, **Vivaldi**, and **Opera**:

1. Install [**SubCaravan on the Chrome Web Store**](https://chromewebstore.google.com/detail/subcaravan/nlckeoeiajekbeioojdnihcmleilejjl).
2. Pin **SubCaravan** to your browser toolbar.
3. Open [youtube.com/feed/channels](https://www.youtube.com/feed/channels), sign in to your source account, and click the **SubCaravan** icon to open the Side Panel.

### Option 2: Download Pre-Built Releases (Chromium & Firefox)

Grab the latest `subcaravan-*-chrome.zip` or `subcaravan-*-firefox.zip` directly from [**GitHub Releases**](https://github.com/afwaniridho/subcaravan/releases).

### Option 3: Build from Source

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

#### Firefox
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select `subcaravan/dist/firefox-mv3/manifest.json`.

---

## Why SubCaravan?

YouTube offers no native way to move subscriptions between accounts—and Google Takeout only exports a static CSV with no import button. Most existing tools require complex Google Cloud OAuth keys, lock large channel lists behind paywalls, break on non-English YouTube layouts, or abort the moment you switch tabs.

| Capability | Typical Scripts &amp; Tools | **SubCaravan** |
| :--- | :--- | :--- |
| **Setup Friction** | Often requires Google Cloud API keys &amp; OAuth consent screens | **Zero setup** — works immediately with your signed-in YouTube tab |
| **YouTube Languages** | Breaks outside English (US) | **100% language-independent** (every YouTube UI &amp; Takeout language) |
| **Large Channel Lists** | Truncates at ~100 without manual scrolling | **Paginates all 1,000+ subscriptions** in seconds; 60fps virtualized list |
| **Brand Accounts** | Easy to target the wrong channel | **Detects active Personal &amp; Brand Accounts** (`X-Goog-PageId`) automatically |
| **Google Takeout Import** | Fails on localized folders or needs API keys for `UC...` IDs | **Locale-agnostic `.zip`, `.csv`, `.json`, `.opml` &amp; pasted URLs** |
| **Smart Diff &amp; Curation** | Raw comma-separated text box | **Search, filter, compare against target, and select only new channels** |
| **Rate-Limit Resilience** | Fails silently or aborts mid-run | **Adaptive jittered pacing, 429 auto-pause &amp; multi-day resume** |
| **Notification Bells** | Ignored | **Mirror source bell or set All / Personalized / None** |
| **Bulk Unsubscribe Safety** | Irreversible; no backup or logs | **Auto Pre-Unsubscribe Backup + CSV error reports + 1-click Retry** |
| **Privacy &amp; Cost** | Paywalled caps or external servers | **Free, MIT open-source &amp; 100% local in browser** |

---

## Key Features

- **Instant Full Account Capture:** Fetches all subscriptions from your active YouTube session in seconds with avatars, `@handle`s, `UC...` IDs, and current notification bell status—plus a language-agnostic structural DOM fallback.
- **Universal Google Takeout Import &amp; Portable Exports:** Drag and drop any Google Takeout `.zip` (works regardless of your Google account language), `subscriptions.csv`, `.json`, `.opml`, or pasted channel links. Export any snapshot to **CSV**, **JSON**, or RSS-ready **OPML** (`feeds/videos.xml?channel_id=...`).
- **Non-Destructive Smart Diff:** Compare any captured or imported list against your active destination account to skip already-subscribed channels without mutating your saved snapshot.
- **Persistent Side Panel + Full Workspace:** Runs inside Chrome's Side Panel (`side_panel`) and Firefox's Sidebar (`sidebar_action`), or expands into a wide full-tab Workspace—no popup focus-loss aborts.
- **Durable MV3 Background Queue:** Survives tab switches and service-worker suspends via `chrome.storage.local` + `chrome.alarms` watchdogs, updating the toolbar badge (`42/120`) and sending desktop notifications when finished.
- **Adaptive Rate-Limit Protection:** Choose **Safe** (`1.8–3.5s` jitter + batch cooldowns), **Balanced**, or **Custom** delays. If YouTube's daily subscribe cap (~75/day) triggers, SubCaravan pauses automatically, preserves remaining channels, and schedules a cooldown reminder.
- **Safe Bulk Unsubscribe:** Requires explicit `<dialog>` confirmation and automatically saves a **Pre-Unsubscribe Backup** snapshot before removing any channel.
- **19 languages** — Choose **Settings → Appearance → Language** to use a different language for SubCaravan without changing your browser. **Automatic** follows your browser’s display language and falls back to English. Your choice is saved on this device. The welcome guide, side panel, workspace, notifications, and store metadata also support Arabic (right to left), Brazilian Portuguese, Dutch, French, German, Hindi, Indonesian, Italian, Japanese, Korean, Polish, Russian, Simplified Chinese, Spanish, Thai, Traditional Chinese, Turkish, and Vietnamese.

---

## FAQ

<details>
<summary><strong>How do I import Google Takeout <code>subscriptions.csv</code> into a new YouTube account?</strong></summary>

Export your YouTube subscriptions from [Google Takeout](https://takeout.google.com/), open YouTube signed in to your destination account, click the SubCaravan icon, and drop the Takeout `.zip` or `subscriptions.csv` file directly into the importer. Click **Compare with active account** to skip channels you already follow. Review the selected channels, choose **Continue**, then click **Start subscribing**.
</details>

<details>
<summary><strong>Can I transfer subscriptions between a Personal Account and a YouTube Brand Account?</strong></summary>

Yes. SubCaravan automatically detects whether your active YouTube tab is a personal Google channel or a Brand Account and displays a `Brand` badge in the top bar before you capture or run any transfer.
</details>

<details>
<summary><strong>Why did YouTube pause my transfer around ~75 channels?</strong></summary>

YouTube enforces a daily anti-spam cap on new subscriptions (typically around 75 per day). When triggered, SubCaravan automatically pauses the queue, preserves every remaining channel locally, and notifies you once the cooldown ends so you can resume without losing progress.
</details>

<details>
<summary><strong>Can I export my YouTube subscriptions to RSS (OPML), NewPipe, or Grayjay?</strong></summary>

Yes. Open the **Snapshots** tab and click **OPML**, **CSV**, or **JSON** on any captured snapshot. OPML exports include standard YouTube RSS feed URLs (`https://www.youtube.com/feeds/videos.xml?channel_id=...`) ready for Feedly, Inoreader, NetNewsWire, NewPipe, and Grayjay.
</details>

<details>
<summary><strong>Is it safe to bulk unsubscribe hundreds of YouTube channels?</strong></summary>

Yes. Before any bulk unsubscribe begins, SubCaravan requires explicit confirmation and automatically saves a local **Pre-Unsubscribe Backup** snapshot. You can export it or re-subscribe anytime.
</details>

<details>
<summary><strong>Does SubCaravan require a Google Cloud API key or send data to any server?</strong></summary>

No. SubCaravan requires zero API keys or OAuth consent screens, collects zero telemetry, and runs 100% locally inside your browser. Permissions are strictly scoped to `https://www.youtube.com/*`.
</details>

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
│   ├── background.ts              # MV3 service worker, onboarding hook, alarms, badges
│   ├── youtube-main.content.ts    # MAIN-world same-origin youtubei/v1 adapter
│   ├── youtube-bridge.content.ts  # ISOLATED bridge + structural DOM fallback
│   ├── sidepanel/                 # Chrome Side Panel / Firefox Sidebar entrypoint
│   ├── workspace/                 # Full-tab workspace entrypoint
│   └── welcome/                   # First-install quick-start guide
├── public/_locales/               # 19 catalogs for the interface and store metadata
├── src/
│   ├── components/
│   │   ├── AppShell.tsx           # Shell, active Brand Account banner, navigation
│   │   ├── WelcomePage.tsx        # First-install 3-step onboarding UI
│   │   ├── RatingBanner.tsx       # Dismissible post-success rating prompt
│   │   ├── migrate/               # CaptureStep, CurateStep, RunStep, ReportStep
│   │   ├── SnapshotsView.tsx      # Local snapshot vault + CSV/JSON/OPML export
│   │   ├── HistoryView.tsx        # Persistent run logs + 1-click Retry Failed
│   │   └── SettingsView.tsx       # Appearance, pacing defaults, privacy controls
│   └── lib/
│       ├── diff.ts                # Non-destructive channel diff & deduplication
│       ├── i18n.ts                # Chrome messages, plural forms, formatting, text direction
│       ├── importExport.ts        # Localized Takeout ZIP, CSV, JSON, OPML parsers
│       ├── jobEngine.ts           # Exact-index durable queue & rate-limit state machine
│       ├── storage.ts             # Typed chrome.storage.local repository
│       └── youtube/               # SAPISIDHASH auth, InnerTube parser, DOM fallback
├── docs/                          # GitHub Pages SEO landing site, privacy.html & assets
├── store-assets/                  # 24-bit RGB CWS screenshots & promo tiles
├── scripts/                       # Icon & store-asset generators
├── tests/                         # Vitest unit test suites
└── CHROMEWEBSTORE.md              # Store listings and localized descriptions
```

---

## Privacy & Permissions

SubCaravan never collects analytics, never runs remote scripts, and never transmits data off your device.

| Permission | Why It Is Needed |
| :--- | :--- |
| `storage` | Saves your local subscription snapshots, queue progress, history reports, settings, and rating-banner preference on your device. |
| `tabs` | Finds your open YouTube tab to read/update subscriptions or opens YouTube, the Workspace, or the one-time Welcome guide. |
| `alarms` | Keeps multi-batch transfers resilient across service-worker suspends and fires rate-limit cooldown reminders. |
| `notifications` | Alerts you when a background transfer finishes or pauses for a YouTube rate-limit cooldown. |
| `sidePanel` | Opens SubCaravan in Chrome's persistent Side Panel alongside YouTube. |
| `https://www.youtube.com/*` | Enables same-origin collection and subscribe/unsubscribe/bell actions from your active YouTube session. |

See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md) for full details and vulnerability reporting.

---

## Development & Packaging Scripts

```bash
pnpm run dev           # Start Chrome MV3 dev mode with HMR
pnpm run dev:firefox   # Start Firefox MV3 dev mode with HMR
pnpm run lint          # Run Biome lint & format checks
pnpm run typecheck     # Run strict TypeScript checking
pnpm test              # Run Vitest unit tests
pnpm run store-assets  # Regenerate 24-bit RGB store screenshots, promos & social preview
pnpm run zip           # Package production Chrome / Edge ZIP -> dist/
pnpm run zip:firefox   # Package production Firefox ZIP       -> dist/
```

---

## Contributing, Disclaimer & License

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request.

*SubCaravan is an independent, open-source project and is not affiliated with, endorsed by, or sponsored by Google LLC or YouTube. YouTube™ is a trademark of Google LLC.*

Released under the [MIT License](LICENSE).
