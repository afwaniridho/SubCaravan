# Privacy Policy for SubCaravan

**Last Updated:** 2026-11-28

SubCaravan ("the extension") is built with a strict **local-first** privacy model. Your data never leaves your browser.

## What Data Is Stored

When you actively use SubCaravan, the following data is stored **only on your device** inside local browser storage (`chrome.storage.local`):

- **Subscription Snapshots:** Channel IDs, handles, channel titles, avatar URLs, and notification bell preferences from YouTube accounts you capture or files you import (`.zip`, `.csv`, `.json`, `.opml`).
- **Transfer Queue & Run History:** Progress counters and per-channel transfer results (succeeded, skipped, or failed status) so interrupted transfers can resume or retry.
- **Preferences:** Your selected theme (`System`, `Light`, or `Dark`), pacing preset, default notification bell setting, and daily transfer counter.

## How Data Is Used

- SubCaravan reads your currently active YouTube session solely when you click **Detect**, **Capture**, **Compare**, **Subscribe**, or **Unsubscribe**.
- All file parsing (Google Takeout archives, CSV, JSON, OPML) and list comparisons happen entirely in-memory on your device.
- SubCaravan does **not** use `chrome.storage.sync`, so none of your snapshots or history are synced to external cloud storage.

## Third-Party Services & Data Sharing

- SubCaravan does **not** collect personal data, analytics, telemetry, crash reports, or browsing history.
- SubCaravan does **not** transmit data to any developer-operated server or third-party service.
- SubCaravan does **not** sell, rent, or share any user data with third parties.
- Network requests are sent solely to `https://www.youtube.com` using your own browser session to perform the subscription actions you explicitly initiate.

## Data Retention & User Controls

Your snapshots, run history, and preferences remain stored locally on your device until you remove them. At any time, you can:

- **Export** any snapshot or run report to CSV, JSON, or OPML.
- **Delete** individual snapshots in the **Snapshots** tab.
- **Erase all stored data** via **Settings → Clear All Local Snapshots & History**.
- **Uninstall** SubCaravan to permanently remove all extension data from your browser.

## Changes to This Policy

If SubCaravan's data practices ever change, this policy will be updated with a revised "Last Updated" date before any corresponding extension update is published.

## Contact

If you have questions about this privacy policy, email **zikrurridhoafwani@outlook.com** or open an issue at https://github.com/afwaniridho/subcaravan/issues.
