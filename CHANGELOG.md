# Changelog

All notable changes to SubCaravan are documented in this file.

## [1.1.2] - 2026-12-16

### Added
- Choose any of the 19 supported languages in Settings → Appearance → Language. The toolbar tooltip and active transfer progress update with your choice. Automatic follows the browser language and falls back to English.

### Fixed
- Editing custom delays keeps the language, theme, and other preferences intact. Delays are rounded to whole milliseconds within the 250–60,000 ms range.
- Rapid settings changes from the side panel and workspace preserve each other.

## [1.1.1] - 2026-12-16

### Added
- The welcome guide, side panel, workspace, notifications, and error messages now follow the browser language in 19 locales, including Spanish and right-to-left Arabic. English remains the default and fallback.
- Added Arabic, Dutch, Hindi, Italian, Polish, Russian, Thai, Traditional Chinese, and Vietnamese store metadata.

### Fixed
- Corrected mixed-direction snapshot names and dates in Arabic, cleaned up export filenames, and removed duplicate notification labels for screen readers.
- Long cooldowns now display in localized hours, minutes, and seconds.

## [1.1.0] - 2026-12-03

### Added
- **10-Language Store Localization (`_locales/`):** Added localized store titles, summaries, and action labels for English (`en`), Spanish (`es`), Portuguese Brazil (`pt_BR`), German (`de`), French (`fr`), Japanese (`ja`), Korean (`ko`), Simplified Chinese (`zh_CN`), Indonesian (`id`), and Turkish (`tr`).
- **First-Install Welcome Guide (`entrypoints/welcome/`):** Opens a clean 3-step onboarding tab on fresh install to guide toolbar pinning, YouTube session capture, and Takeout imports.
- **Post-Success Rating Banner (`src/components/RatingBanner.tsx`):** Added a permanently dismissible rating prompt shown after completing a successful transfer run or multiple snapshot exports.
- **Upgraded Store Visuals & Social Preview (`scripts/generate-store-assets.mjs`):** Added deterministic headless Chrome generator producing 5 framed `1280×800` 24-bit RGB Chrome Web Store screenshots, refreshed promo tiles (`440×280`, `1400×560`), and a `1280×640` GitHub social preview card.
- **GitHub Pages SEO Landing Site (`docs/index.html`, `docs/sitemap.xml`, `docs/robots.txt`):** Added a static landing page with `SoftwareApplication` and `FAQPage` JSON-LD structured data linked directly to the Chrome Web Store listing.

### Changed
- Updated manifest `name` to trademark-compliant `SubCaravan - Transfer, Export & Manage Subscriptions for YouTube™` via `default_locale: "en"` and `__MSG_*__` placeholders.
- Updated `README.md` with prominent Chrome Web Store install badges, live store CTAs, and an SEO-friendly FAQ section.
- Upgraded `CHROMEWEBSTORE.md` into a full multi-store launch kit with native publish-ready descriptions for all 10 locales.

## [1.0.0] - 2026-11-28

### Added
- Initial Chrome and Firefox Manifest V3 release of SubCaravan.
- Full subscription capture for Personal and Brand Accounts across all YouTube UI languages.
- Universal localized Google Takeout `.zip`, `.csv`, `.json`, and `.opml` import and export (including RSS-ready OPML feeds).
- Non-destructive Smart Diff, notification bell sync, adaptive jittered rate-limit pacing with multi-day resume, safe bulk unsubscribe with automatic Pre-Unsubscribe Backup, and persistent CSV run reports with 1-click Retry Failed.
