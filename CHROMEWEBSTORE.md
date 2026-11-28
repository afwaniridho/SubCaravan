# Chrome Web Store Listing — SubCaravan

> Last Updated: 2026-11-28

## Store Listing

**Extension Name** [REQUIRED]
SubCaravan

**Short Description** [REQUIRED]
<!-- 126 chars (max 132) -->
Transfer, back up, and manage YouTube subscriptions across accounts with smart diffing, rate-limit pacing, and Takeout import.

**Detailed Description** [REQUIRED]
Move, back up, and manage your YouTube channel subscriptions across accounts in seconds, completely inside your browser.

FEATURES
• Full subscription capture — collect all your subscriptions from your active YouTube channel, including Brand Accounts, in any language.
• Smart diff and selective curation — search, filter, and compare against your destination account so already-subscribed channels are skipped automatically.
• Universal Google Takeout import and export — drop any Takeout .zip archive (regardless of account language), .csv, .json, or .opml file, or export RSS-ready OPML feeds and CSV backups anytime.
• Adaptive pacing and multi-day resume — paces requests safely, pauses automatically if YouTube applies a daily limit, and saves remaining channels so you can resume later.
• Notification bell preferences — carry over source bell settings or set channels to All, Personalized, or None during transfer.
• Safe bulk unsubscribe — requires confirmation and automatically saves a local backup snapshot before removing any subscriptions.
• Persistent run reports — inspect succeeded, skipped, or failed channels after every run and retry failed items in one click.

HOW TO USE
1. Sign in to your source YouTube account and click the SubCaravan icon to open the side panel (or expand to the full workspace).
2. Click Capture Active Account, or drop a Google Takeout .zip / .csv file.
3. Switch to your target YouTube account, click Compare with Active Account to highlight new channels, and adjust your selection.
4. Pick a pacing preset and click Start Subscribe. You can switch tabs and browse normally while SubCaravan runs quietly in the background.

PRIVACY
SubCaravan does not collect any personal data. All subscription snapshots, transfer queues, run reports, and preferences are stored locally on your device and are never transmitted to any external server.

PERMISSIONS
• "Read and change your data on youtube.com" — needed only to capture your subscription list and perform the subscribe, unsubscribe, or bell updates you start.
• "Display notifications" — alerts you when a background transfer finishes or pauses for a YouTube cooldown.
• "Storage" & "Alarms" — saves your snapshots and transfer queue locally so long-running transfers can resume cleanly.
• "Tabs" — locates your open YouTube tab or opens YouTube/the full workspace when requested.

SUPPORT
Found a bug or have feedback? Email zikrurridhoafwani@outlook.com or open an issue at https://github.com/afwaniridho/subcaravan/issues.

Version 1.0.0 — Initial release with full subscription capture, Brand Account support, localized Takeout/OPML import and export, Smart Diff, adaptive pacing, bell sync, and safe bulk unsubscribe.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Transfer, back up, and manage YouTube channel subscriptions locally across accounts.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `store-assets/store-icon-128x128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/screenshot-1-curate-diff.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/screenshot-2-live-queue.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/screenshot-3-capture-import.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/promo-small-440x280.png` |
| Marquee Promo Tile | 1400×560 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/promo-marquee-1400x560.png` |

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Stores user-saved subscription snapshots, transfer queue progress, run history reports, and appearance/pacing preferences locally on the user's device. |
| `tabs` | permissions | Locates an open YouTube tab to detect the currently active channel and dispatch subscription collection or transfer actions, or opens YouTube or the full workspace tab when requested by the user. |
| `alarms` | permissions | Schedules periodic watchdog checks to resume multi-batch transfers reliably and triggers cooldown-complete reminders after YouTube daily rate limits lift. |
| `notifications` | permissions | Displays desktop notifications when a background subscription transfer finishes or pauses for a YouTube rate-limit cooldown. |
| `sidePanel` | permissions | Displays SubCaravan in Chrome's persistent Side Panel alongside YouTube so long-running transfers and Takeout file imports are never interrupted by popup focus loss. |
| `https://www.youtube.com/*` | host_permissions | Allows SubCaravan to read the signed-in user's subscription list and perform user-initiated subscribe, unsubscribe, and notification preference actions directly on YouTube. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | Not collected | No |
| Health info | No | No | Not collected | No |
| Financial info | No | No | Not collected | No |
| Authentication info | No | No | Uses existing browser session on youtube.com locally | No |
| Personal communications | No | No | Not collected | No |
| Location | No | No | Not collected | No |
| Web history | No | No | Not collected | No |
| User activity | No | No | Not collected | No |
| Website content | No | No | Reads user's subscription list locally for transfer/export only | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
- GitHub Pages (recommended once enabled): `https://afwaniridho.github.io/subcaravan/privacy.html`
- Direct GitHub file (works immediately after pushing repo): `https://github.com/afwaniridho/subcaravan/blob/main/PRIVACY.md`

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
afwaniridho

**Contact Email** [REQUIRED]
zikrurridhoafwani@outlook.com

**Support URL** [RECOMMENDED]
https://github.com/afwaniridho/subcaravan/issues

**Homepage URL** [RECOMMENDED]
https://github.com/afwaniridho/subcaravan

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-11-28 | Initial clean-room release of SubCaravan | Ready for Submission |

## Pre-Submit Verification

- [x] `manifest_version` is `3`
- [x] `description` in `manifest.json` is `126` chars (`<= 132`)
- [x] `host_permissions` strictly scoped to `https://www.youtube.com/*` (no `<all_urls>`)
- [x] Zero remotely hosted code or external network servers
- [x] `dist/subcaravan-1.0.0-chrome.zip` audited clean of dev/repo files
- [x] All store graphics sized to exact CWS pixel dimensions with 24-bit opaque PNGs for screenshots and promo tiles
