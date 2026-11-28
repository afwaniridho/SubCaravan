# Security Policy

## Local-First Privacy Architecture

SubCaravan operates **100% locally inside your browser**:
- No channel lists, snapshots, cookies, or transfer histories are transmitted to external servers.
- All requests to `https://www.youtube.com/youtubei/v1/*` execute directly from your signed-in YouTube browser session.
- Extension storage uses `chrome.storage.local` exclusively on your device.

## Reporting a Vulnerability

If you discover a security issue (such as XSS, unsafe storage handling, or permission leaks), please **do not** open a public issue with exploit details.

Instead, email `zikrurridhoafwani@outlook.com` or open a private GitHub Security Advisory with:
- A clear description of the vulnerability and affected files
- Steps to reproduce or proof of concept
- Suggested mitigation (if known)

We will acknowledge reports within 72 hours and coordinate a fix before public disclosure.
