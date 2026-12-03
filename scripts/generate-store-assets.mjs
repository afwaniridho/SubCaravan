import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const STORE_DIR = path.join(ROOT, 'store-assets');
const DOCS_ASSETS_DIR = path.join(ROOT, 'docs', 'assets');
const ICON_SRC = path.join(ROOT, 'public', 'icons', 'icon-128.png');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Google Chrome executable not found. Set CHROME_PATH env var.');
}

function toDataUri(filePath) {
  const buf = fs.readFileSync(filePath);
  return `data:image/png;base64,${buf.toString('base64')}`;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function convertPngToRgb24(inputPath, outputPath) {
  const buf = fs.readFileSync(inputPath);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.subarray(0, 8).equals(sig)) {
    throw new Error(`Invalid PNG signature: ${inputPath}`);
  }

  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  let offset = 8;
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buf.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }

  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    throw new Error(`Unsupported PNG format (${bitDepth}-bit, colorType=${colorType})`);
  }

  if (colorType === 2) {
    fs.copyFileSync(inputPath, outputPath);
    return;
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = 4;
  const srcStride = width * bpp + 1;
  const dstStride = width * 3 + 1;
  const outRaw = Buffer.alloc(height * dstStride);
  const prevRow = Buffer.alloc(width * bpp);
  const currRow = Buffer.alloc(width * bpp);

  for (let y = 0; y < height; y++) {
    const rowStart = y * srcStride;
    const filter = raw[rowStart];

    for (let x = 0; x < width * bpp; x++) {
      const val = raw[rowStart + 1 + x];
      const left = x >= bpp ? currRow[x - bpp] : 0;
      const up = prevRow[x];
      const upLeft = x >= bpp ? prevRow[x - bpp] : 0;

      let recon = val;
      if (filter === 1) recon = (val + left) & 0xff;
      else if (filter === 2) recon = (val + up) & 0xff;
      else if (filter === 3) recon = (val + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paethPredictor(left, up, upLeft)) & 0xff;

      currRow[x] = recon;
    }

    const dstRow = y * dstStride;
    outRaw[dstRow] = 0;
    for (let px = 0; px < width; px++) {
      const a = currRow[px * 4 + 3] / 255;
      outRaw[dstRow + 1 + px * 3] = Math.round(currRow[px * 4] * a + 255 * (1 - a));
      outRaw[dstRow + 1 + px * 3 + 1] = Math.round(currRow[px * 4 + 1] * a + 255 * (1 - a));
      outRaw[dstRow + 1 + px * 3 + 2] = Math.round(currRow[px * 4 + 2] * a + 255 * (1 - a));
    }

    currRow.copy(prevRow);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(outRaw, { level: 9 });
  const outPng = Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);

  fs.writeFileSync(outputPath, outPng);
}

function renderHtmlToRgbPng(chromePath, html, width, height, outputPath) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'subcaravan-asset-'));
  const htmlPath = path.join(tmpDir, 'slide.html');
  const rawPngPath = path.join(tmpDir, 'raw.png');
  fs.writeFileSync(htmlPath, html, 'utf8');

  try {
    execFileSync(
      chromePath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        `--window-size=${width},${height}`,
        `--screenshot=${rawPngPath}`,
        `file://${htmlPath}`,
      ],
      { stdio: 'pipe' },
    );
    convertPngToRgb24(rawPngPath, outputPath);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%;
    height: 100%;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    color: #111214;
  }
  .slide-light {
    width: 100%;
    height: 100%;
    background:
      radial-gradient(circle at 12% 10%, rgba(217, 27, 66, 0.09), transparent 44%),
      radial-gradient(circle at 90% 90%, rgba(217, 27, 66, 0.06), transparent 48%),
      #f5f5f7;
    padding: 40px 56px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .slide-dark {
    width: 100%;
    height: 100%;
    background:
      radial-gradient(circle at 18% 12%, rgba(251, 75, 104, 0.16), transparent 45%),
      radial-gradient(circle at 86% 88%, rgba(52, 211, 153, 0.09), transparent 48%),
      #0e0f12;
    color: #f4f5f7;
    padding: 40px 56px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    background: #111214;
    color: #ffffff;
    margin-bottom: 14px;
  }
  .eyebrow-accent {
    background: #d91b42;
    color: #ffffff;
  }
  .eyebrow-dark {
    background: rgba(251, 75, 104, 0.18);
    color: #ff7a92;
    border: 1px solid rgba(251, 75, 104, 0.35);
  }
  h1 {
    font-size: 38px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.12;
    text-align: center;
    max-width: 960px;
  }
  .subtitle {
    margin-top: 10px;
    font-size: 17px;
    line-height: 1.45;
    color: #555966;
    text-align: center;
    max-width: 780px;
  }
  .slide-dark .subtitle {
    color: #9ca1ae;
  }
  .window-frame {
    margin-top: 26px;
    width: 100%;
    flex: 1;
    background: #ffffff;
    border: 1px solid rgba(17, 18, 20, 0.1);
    border-bottom: none;
    border-radius: 18px 18px 0 0;
    box-shadow: 0 24px 60px rgba(17, 18, 20, 0.14);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .window-frame-dark {
    background: #17181d;
    border-color: rgba(255, 255, 255, 0.12);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
  }
  .window-chrome {
    height: 36px;
    padding: 0 16px;
    background: #f0f1f4;
    border-bottom: 1px solid rgba(17, 18, 20, 0.08);
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .window-frame-dark .window-chrome {
    background: #1f2128;
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: #d1d5db; }
  .dot-r { background: #ff5f57; }
  .dot-y { background: #febc2e; }
  .dot-g { background: #28c840; }
  .chrome-pill {
    margin-left: 10px;
    font-size: 12px;
    font-weight: 500;
    color: #636773;
    background: #ffffff;
    border: 1px solid rgba(17, 18, 20, 0.08);
    border-radius: 999px;
    padding: 3px 12px;
  }
  .window-frame-dark .chrome-pill {
    background: #14151a;
    color: #9ca1ae;
    border-color: rgba(255, 255, 255, 0.1);
  }
  .frame-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }
`;

function buildSlide1SmartDiff(workspaceLightUri) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>
    <div class="slide-light">
      <div class="eyebrow eyebrow-accent">Transfer Subscriptions · Zero API Setup</div>
      <h1>Move YouTube subscriptions with Smart Diff.</h1>
      <p class="subtitle">Detects Personal &amp; Brand Accounts in any language and automatically skips channels you already follow.</p>
      <div class="window-frame">
        <div class="window-chrome">
          <span class="dot dot-r"></span><span class="dot dot-y"></span><span class="dot dot-g"></span>
          <span class="chrome-pill">SubCaravan Workspace — Smart Diff &amp; Channel Curation</span>
        </div>
        <img class="frame-img" src="${workspaceLightUri}" alt="Smart Diff" />
      </div>
    </div>
  </body></html>`;
}

function buildSlide2TakeoutOpml(sidepanelUri) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${BASE_CSS}
    .split {
      margin-top: 22px;
      width: 100%;
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 0.92fr 1.08fr;
      gap: 24px;
      align-items: stretch;
      padding-bottom: 30px;
    }
    .panel-card {
      background: #ffffff;
      border: 1px solid rgba(17, 18, 20, 0.09);
      border-radius: 18px;
      box-shadow: 0 18px 46px rgba(17, 18, 20, 0.1);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .side-shot {
      width: 100%;
      flex: 1;
      min-height: 0;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
    .feature-stack {
      display: flex;
      flex-direction: column;
      gap: 14px;
      justify-content: space-between;
      min-height: 0;
    }
    .fcard {
      background: #ffffff;
      border: 1px solid rgba(17, 18, 20, 0.09);
      border-radius: 16px;
      padding: 18px 22px;
      box-shadow: 0 8px 24px rgba(17, 18, 20, 0.06);
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .ftag {
      display: inline-block;
      align-self: flex-start;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #d91b42;
      background: rgba(217, 27, 66, 0.1);
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 8px;
    }
    .fcard h2 { font-size: 18.5px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 5px; }
    .fcard p { font-size: 14px; color: #555966; line-height: 1.45; }
    .chips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
    .chip {
      font-size: 12px;
      font-weight: 600;
      color: #111214;
      background: #f0f1f4;
      border: 1px solid rgba(17, 18, 20, 0.08);
      padding: 4px 10px;
      border-radius: 7px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
  </style></head><body>
    <div class="slide-light">
      <div class="eyebrow">Google Takeout · CSV · JSON · RSS OPML</div>
      <h1>Import any Takeout file. Export backups anytime.</h1>
      <p class="subtitle">Drop localized Google Takeout archives in any language or export portable CSV, JSON, and RSS-ready OPML feeds.</p>
      <div class="split">
        <div class="panel-card">
          <div class="window-chrome">
            <span class="dot dot-r"></span><span class="dot dot-y"></span><span class="dot dot-g"></span>
            <span class="chrome-pill">Chrome Side Panel — Capture &amp; Import</span>
          </div>
          <img class="side-shot" src="${sidepanelUri}" alt="Side Panel Capture" />
        </div>
        <div class="feature-stack">
          <div class="fcard">
            <span class="ftag">Locale-Agnostic Takeout</span>
            <h2>Works in every Google account language</h2>
            <p>Drop a raw Takeout <code>.zip</code> or <code>subscriptions.csv</code> — parses English, Spanish, German, Japanese, Korean, French &amp; more automatically.</p>
            <div class="chips">
              <span class="chip">takeout.zip</span>
              <span class="chip">subscriptions.csv</span>
              <span class="chip">channels.json</span>
              <span class="chip">feeds.opml</span>
            </div>
          </div>
          <div class="fcard">
            <span class="ftag">Portable RSS &amp; Backups</span>
            <h2>One-click export for RSS readers &amp; apps</h2>
            <p>Export standard RSS-ready OPML feeds or clean CSV/JSON snapshots for NewPipe, Grayjay, Feedly, and Inoreader.</p>
          </div>
          <div class="fcard">
            <span class="ftag">Persistent Side Panel</span>
            <h2>Never aborts when switching tabs</h2>
            <p>Stays docked beside YouTube so file imports and long transfers never reset from popup focus loss.</p>
          </div>
        </div>
      </div>
    </div>
  </body></html>`;
}

function buildSlide3BackgroundQueue(workspaceDarkUri) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>
    <div class="slide-dark">
      <div class="eyebrow eyebrow-dark">Adaptive Rate-Limit Protection · Dark Mode</div>
      <h1>Runs quietly in the background with multi-day resume.</h1>
      <p class="subtitle">Safe jittered pacing respects YouTube daily caps, pauses automatically if limited, and notifies you when ready to resume.</p>
      <div class="window-frame window-frame-dark">
        <div class="window-chrome">
          <span class="dot dot-r"></span><span class="dot dot-y"></span><span class="dot dot-g"></span>
          <span class="chrome-pill">SubCaravan Workspace — Live Background Queue</span>
        </div>
        <img class="frame-img" src="${workspaceDarkUri}" alt="Background Queue" />
      </div>
    </div>
  </body></html>`;
}

function buildSlide4BulkUnsubscribe(iconUri) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${BASE_CSS}
    .grid-2 {
      margin-top: 28px;
      width: 100%;
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      padding-bottom: 38px;
    }
    .card {
      background: #ffffff;
      border: 1px solid rgba(17, 18, 20, 0.09);
      border-radius: 18px;
      padding: 28px;
      box-shadow: 0 16px 40px rgba(17, 18, 20, 0.08);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
    .badge-red {
      background: rgba(217, 27, 66, 0.12);
      color: #d91b42;
      font-weight: 700;
      font-size: 12px;
      padding: 5px 12px;
      border-radius: 999px;
    }
    .badge-green {
      background: rgba(15, 138, 95, 0.12);
      color: #0f8a5f;
      font-weight: 700;
      font-size: 12px;
      padding: 5px 12px;
      border-radius: 999px;
    }
    .dialog-box {
      background: #f9fafb;
      border: 1px solid rgba(17, 18, 20, 0.09);
      border-radius: 14px;
      padding: 22px;
    }
    .dialog-box h3 { font-size: 19px; font-weight: 700; margin-bottom: 8px; }
    .dialog-box p { font-size: 14px; color: #555966; line-height: 1.5; margin-bottom: 18px; }
    .backup-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(15, 138, 95, 0.09);
      border: 1px solid rgba(15, 138, 95, 0.25);
      color: #0b6b49;
      border-radius: 10px;
      padding: 11px 14px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 18px;
    }
    .btn-row { display: flex; justify-content: flex-end; gap: 10px; }
    .btn-ghost {
      padding: 9px 16px;
      border-radius: 10px;
      background: #eceef2;
      font-size: 13.5px;
      font-weight: 600;
      color: #111214;
    }
    .btn-danger {
      padding: 9px 18px;
      border-radius: 10px;
      background: #d91b42;
      font-size: 13.5px;
      font-weight: 700;
      color: #ffffff;
    }
    .bell-list { display: flex; flex-direction: column; gap: 12px; }
    .bell-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 13px 16px;
      background: #f9fafb;
      border: 1px solid rgba(17, 18, 20, 0.08);
      border-radius: 12px;
    }
    .ch-info { display: flex; align-items: center; gap: 12px; }
    .av {
      width: 34px; height: 34px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 700; font-size: 14px;
    }
    .ch-name { font-size: 14.5px; font-weight: 650; }
    .ch-handle { font-size: 12px; color: #636773; }
    .bell-pill {
      font-size: 12px; font-weight: 700; padding: 5px 11px; border-radius: 999px;
      background: #ffffff; border: 1px solid rgba(17, 18, 20, 0.12); color: #111214;
    }
    .bell-pill-accent {
      background: rgba(217, 27, 66, 0.1);
      border-color: rgba(217, 27, 66, 0.25);
      color: #d91b42;
    }
    .card-foot {
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid rgba(17, 18, 20, 0.08);
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13.5px;
      color: #555966;
    }
    .card-foot img { width: 22px; height: 22px; border-radius: 6px; }
  </style></head><body>
    <div class="slide-light">
      <div class="eyebrow eyebrow-accent">Safe Bulk Cleanup &amp; Notification Sync</div>
      <h1>Bulk unsubscribe safely. Sync notification bells.</h1>
      <p class="subtitle">Clean up hundreds of inactive channels with automatic Pre-Unsubscribe Backup snapshots and one-click retry reports.</p>
      <div class="grid-2">
        <div class="card">
          <div>
            <div class="card-header">
              <span style="font-size:18px;font-weight:750;">Safe Bulk Unsubscribe</span>
              <span class="badge-red">Auto-Backup Guard</span>
            </div>
            <div class="dialog-box">
              <h3>Unsubscribe from 142 channels?</h3>
              <p>Before removing a single channel, SubCaravan automatically archives a local snapshot so you can restore any channel anytime.</p>
              <div class="backup-pill">✓ Pre-Unsubscribe Backup snapshot saved automatically</div>
              <div class="btn-row">
                <span class="btn-ghost">Cancel</span>
                <span class="btn-danger">Unsubscribe (142)</span>
              </div>
            </div>
          </div>
          <div class="card-foot">
            <img src="${iconUri}" alt="SubCaravan" />
            <span>Every run generates a downloadable CSV audit report with 1-click Retry Failed.</span>
          </div>
        </div>
        <div class="card">
          <div>
            <div class="card-header">
              <span style="font-size:18px;font-weight:750;">Notification Bell Sync</span>
              <span class="badge-green">Mirror or Override</span>
            </div>
            <div class="bell-list">
              <div class="bell-row">
                <div class="ch-info">
                  <div class="av" style="background:#1d4ed8;">M</div>
                  <div><div class="ch-name">Marques Brownlee</div><div class="ch-handle">@mkbhd</div></div>
                </div>
                <span class="bell-pill bell-pill-accent">All Notifications</span>
              </div>
              <div class="bell-row">
                <div class="ch-info">
                  <div class="av" style="background:#0f8a5f;">V</div>
                  <div><div class="ch-name">Veritasium</div><div class="ch-handle">@veritasium</div></div>
                </div>
                <span class="bell-pill bell-pill-accent">Mirror Source Bell</span>
              </div>
              <div class="bell-row">
                <div class="ch-info">
                  <div class="av" style="background:#7c3aed;">K</div>
                  <div><div class="ch-name">Kurzgesagt</div><div class="ch-handle">@kurzgesagt</div></div>
                </div>
                <span class="bell-pill">Personalized</span>
              </div>
              <div class="bell-row">
                <div class="ch-info">
                  <div class="av" style="background:#ea580c;">F</div>
                  <div><div class="ch-name">Fireship</div><div class="ch-handle">@fireship</div></div>
                </div>
                <span class="bell-pill">None (Quiet)</span>
              </div>
            </div>
          </div>
          <div class="card-foot">
            <span>Preserve each channel's exact bell setting or apply All, Personalized, or None globally.</span>
          </div>
        </div>
      </div>
    </div>
  </body></html>`;
}

function buildSlide5PrivacyLocal(iconUri) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${BASE_CSS}
    .pillars {
      margin-top: 32px;
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .pillar {
      background: #17181d;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 18px;
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .p-num {
      font-size: 30px;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #fb4b68;
    }
    .p-num-green { color: #34d399; }
    .pillar h2 { font-size: 19px; font-weight: 700; color: #f4f5f7; }
    .pillar p { font-size: 14.5px; color: #9ca1ae; line-height: 1.5; }
    .bottom-strip {
      margin-top: 24px;
      width: 100%;
      background: #17181d;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 18px;
      padding: 22px 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }
    .brand-row { display: flex; align-items: center; gap: 14px; }
    .brand-row img { width: 48px; height: 48px; border-radius: 12px; }
    .browsers { display: flex; gap: 10px; flex-wrap: wrap; }
    .b-pill {
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #f4f5f7;
      font-size: 13px;
      font-weight: 600;
    }
  </style></head><body>
    <div class="slide-dark" style="padding-bottom: 42px; justify-content: center;">
      <div class="eyebrow eyebrow-dark">100% Local · Open Source · MIT License</div>
      <h1>Your subscriptions never leave your browser.</h1>
      <p class="subtitle">Zero external servers, zero analytics, zero Google Cloud OAuth setup — strictly scoped to youtube.com only.</p>
      <div class="pillars">
        <div class="pillar">
          <div class="p-num p-num-green">0 KB</div>
          <h2>Zero Data Collected</h2>
          <p>Snapshots, transfer queues, and run logs stay strictly on your device in local browser storage.</p>
        </div>
        <div class="pillar">
          <div class="p-num">0 Setup</div>
          <h2>No API Keys Required</h2>
          <p>Works immediately with your active signed-in YouTube session — no OAuth consent screens or quotas to configure.</p>
        </div>
        <div class="pillar">
          <div class="p-num p-num-green">100%</div>
          <h2>Free &amp; Open Source</h2>
          <p>Auditable MIT-licensed source code on GitHub with no paywalls, channel limits, or locked exports.</p>
        </div>
      </div>
      <div class="bottom-strip">
        <div class="brand-row">
          <img src="${iconUri}" alt="SubCaravan" />
          <div>
            <div style="font-size:18px;font-weight:750;color:#f4f5f7;">SubCaravan</div>
            <div style="font-size:13.5px;color:#9ca1ae;">Transfer, Export &amp; Manage Subscriptions for YouTube™</div>
          </div>
        </div>
        <div class="browsers">
          <span class="b-pill">Chrome</span>
          <span class="b-pill">Edge</span>
          <span class="b-pill">Brave</span>
          <span class="b-pill">Firefox</span>
        </div>
      </div>
    </div>
  </body></html>`;
}

function buildSmallPromo(iconUri) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 440px; height: 280px; overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .tile {
      width: 100%; height: 100%;
      background:
        radial-gradient(circle at 85% 15%, rgba(217, 27, 66, 0.14), transparent 55%),
        radial-gradient(circle at 12% 90%, rgba(217, 27, 66, 0.08), transparent 50%),
        #ffffff;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; padding: 24px 28px;
    }
    .icon {
      width: 68px; height: 68px; border-radius: 17px;
      box-shadow: 0 12px 28px rgba(217, 27, 66, 0.25);
      margin-bottom: 14px;
    }
    h1 { font-size: 28px; font-weight: 800; letter-spacing: -0.03em; color: #111214; }
    p { margin-top: 6px; font-size: 13.5px; font-weight: 500; color: #555966; line-height: 1.38; max-width: 340px; }
    .pill {
      margin-top: 14px;
      padding: 6px 14px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid rgba(217, 27, 66, 0.22);
      box-shadow: 0 4px 14px rgba(17, 18, 20, 0.06);
      font-size: 11.5px;
      font-weight: 700;
      color: #d91b42;
    }
  </style></head><body>
    <div class="tile">
      <img class="icon" src="${iconUri}" alt="SubCaravan" />
      <h1>SubCaravan</h1>
      <p>Transfer, export &amp; bulk manage YouTube™ subscriptions across accounts.</p>
      <div class="pill">Smart Diff · Takeout &amp; OPML · 100% Local</div>
    </div>
  </body></html>`;
}

function buildMarqueeOrSocial(iconUri, workspaceLightUri, width, height, isSocial) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${width}px; height: ${height}px; overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .wrap {
      width: 100%; height: 100%;
      background:
        radial-gradient(circle at 12% 18%, rgba(217, 27, 66, 0.13), transparent 46%),
        radial-gradient(circle at 90% 85%, rgba(217, 27, 66, 0.07), transparent 48%),
        #f7f7f9;
      padding: ${isSocial ? '44px 48px' : '40px 52px'};
      display: grid;
      grid-template-columns: ${isSocial ? '0.94fr 1.06fr' : '0.92fr 1.08fr'};
      gap: 36px;
      align-items: center;
    }
    .brand { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
    .brand img { width: 52px; height: 52px; border-radius: 14px; box-shadow: 0 10px 24px rgba(217, 27, 66, 0.24); }
    .brand span { font-size: 25px; font-weight: 800; letter-spacing: -0.025em; color: #111214; }
    h1 {
      font-size: ${isSocial ? '42px' : '44px'};
      font-weight: 850;
      letter-spacing: -0.035em;
      line-height: 1.07;
      color: #111214;
    }
    .desc {
      margin-top: 15px;
      font-size: 16.5px;
      line-height: 1.5;
      color: #555966;
      max-width: 500px;
    }
    .pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
    .pill {
      padding: 7px 13px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid rgba(17, 18, 20, 0.09);
      box-shadow: 0 4px 12px rgba(17, 18, 20, 0.05);
      font-size: 13px;
      font-weight: 700;
      color: #111214;
    }
    .shot-card {
      background: #f5f5f7;
      border-radius: 18px;
      border: 1px solid rgba(17, 18, 20, 0.1);
      box-shadow: 0 24px 56px rgba(17, 18, 20, 0.14);
      overflow: hidden;
      width: 100%;
    }
    .shot-card img { width: 100%; height: auto; display: block; }
  </style></head><body>
    <div class="wrap">
      <div>
        <div class="brand">
          <img src="${iconUri}" alt="SubCaravan" />
          <span>SubCaravan</span>
        </div>
        <h1>Transfer &amp; back up YouTube™ subscriptions cleanly.</h1>
        <p class="desc">Move channels across Personal or Brand Accounts, compare with Smart Diff, import Google Takeout archives, export RSS OPML, or bulk unsubscribe safely.</p>
        <div class="pills">
          <span class="pill">Zero API Setup</span>
          <span class="pill">Takeout &amp; OPML</span>
          <span class="pill">Rate-Limit Resume</span>
          <span class="pill">100% Local</span>
        </div>
      </div>
      <div class="shot-card">
        <img src="${workspaceLightUri}" alt="SubCaravan Workspace" />
      </div>
    </div>
  </body></html>`;
}

function main() {
  const chromePath = findChrome();
  fs.mkdirSync(STORE_DIR, { recursive: true });
  fs.mkdirSync(DOCS_ASSETS_DIR, { recursive: true });

  fs.copyFileSync(ICON_SRC, path.join(STORE_DIR, 'store-icon-128x128.png'));

  const iconUri = toDataUri(ICON_SRC);
  const workspaceLightUri = toDataUri(path.join(DOCS_ASSETS_DIR, 'workspace-light.png'));
  const workspaceDarkUri = toDataUri(path.join(DOCS_ASSETS_DIR, 'workspace-dark.png'));
  const sidepanelLightUri = toDataUri(path.join(DOCS_ASSETS_DIR, 'sidepanel-light.png'));

  const jobs = [
    {
      name: 'screenshot-1-transfer-smart-diff.png',
      html: buildSlide1SmartDiff(workspaceLightUri),
      width: 1280,
      height: 800,
      dest: path.join(STORE_DIR, 'screenshot-1-transfer-smart-diff.png'),
    },
    {
      name: 'screenshot-2-takeout-opml.png',
      html: buildSlide2TakeoutOpml(sidepanelLightUri),
      width: 1280,
      height: 800,
      dest: path.join(STORE_DIR, 'screenshot-2-takeout-opml.png'),
    },
    {
      name: 'screenshot-3-background-queue.png',
      html: buildSlide3BackgroundQueue(workspaceDarkUri),
      width: 1280,
      height: 800,
      dest: path.join(STORE_DIR, 'screenshot-3-background-queue.png'),
    },
    {
      name: 'screenshot-4-bulk-unsubscribe-bells.png',
      html: buildSlide4BulkUnsubscribe(iconUri),
      width: 1280,
      height: 800,
      dest: path.join(STORE_DIR, 'screenshot-4-bulk-unsubscribe-bells.png'),
    },
    {
      name: 'screenshot-5-privacy-local.png',
      html: buildSlide5PrivacyLocal(iconUri),
      width: 1280,
      height: 800,
      dest: path.join(STORE_DIR, 'screenshot-5-privacy-local.png'),
    },
    {
      name: 'promo-small-440x280.png',
      html: buildSmallPromo(iconUri),
      width: 440,
      height: 280,
      dest: path.join(STORE_DIR, 'promo-small-440x280.png'),
    },
    {
      name: 'promo-marquee-1400x560.png',
      html: buildMarqueeOrSocial(iconUri, workspaceLightUri, 1400, 560, false),
      width: 1400,
      height: 560,
      dest: path.join(STORE_DIR, 'promo-marquee-1400x560.png'),
    },
    {
      name: 'github-social-preview-1280x640.png',
      html: buildMarqueeOrSocial(iconUri, workspaceLightUri, 1280, 640, true),
      width: 1280,
      height: 640,
      dest: path.join(DOCS_ASSETS_DIR, 'social-preview.png'),
    },
  ];

  for (const job of jobs) {
    renderHtmlToRgbPng(chromePath, job.html, job.width, job.height, job.dest);
    console.log(`Generated ${job.name} (${job.width}x${job.height}, 24-bit RGB)`);
  }

  fs.copyFileSync(
    path.join(STORE_DIR, 'screenshot-1-transfer-smart-diff.png'),
    path.join(DOCS_ASSETS_DIR, 'hero-smart-diff.png'),
  );
  fs.copyFileSync(
    path.join(STORE_DIR, 'screenshot-2-takeout-opml.png'),
    path.join(DOCS_ASSETS_DIR, 'feature-takeout-opml.png'),
  );
  fs.copyFileSync(
    path.join(STORE_DIR, 'screenshot-3-background-queue.png'),
    path.join(DOCS_ASSETS_DIR, 'feature-background-queue.png'),
  );
}

main();
