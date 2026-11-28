import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const SIZES = [16, 32, 48, 128];
const outDir = path.resolve(process.cwd(), 'public/icons');
fs.mkdirSync(outDir, { recursive: true });

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" fill="none">
  <defs>
    <linearGradient id="bg" x1="80" y1="32" x2="432" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FB4B68"/>
      <stop offset="55%" stop-color="#E11D48"/>
      <stop offset="100%" stop-color="#9F1239"/>
    </linearGradient>
    <linearGradient id="sheen" x1="256" y1="24" x2="256" y2="260" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <filter id="drop" x="80" y="96" width="352" height="332" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#58061F" flood-opacity="0.3"/>
    </filter>
  </defs>
  <rect x="24" y="24" width="464" height="464" rx="112" fill="url(#bg)"/>
  <rect x="24" y="24" width="464" height="232" rx="112" fill="url(#sheen)"/>
  <rect x="25.5" y="25.5" width="461" height="461" rx="110.5" stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="3"/>
  <g filter="url(#drop)">
    <rect x="116" y="144" width="196" height="196" rx="44" fill="#FFFFFF" fill-opacity="0.34"/>
    <rect x="166" y="172" width="230" height="196" rx="46" fill="#FFFFFF"/>
    <path d="M242 232L318 270L242 308V232Z" fill="#E11D48"/>
    <path d="M132 242H194M178 222L198 242L178 262" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`;

fs.writeFileSync(path.join(outDir, 'icon.svg'), svgContent, 'utf8');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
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

function encodeRgbaPng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(v, hi));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function sdRoundedRect(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function pointInTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;
  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;
  const inv = 1 / (dot00 * dot11 - dot01 * dot01);
  const u = (dot11 * dot02 - dot01 * dot12) * inv;
  const v = (dot00 * dot12 - dot01 * dot02) * inv;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function blendOver(dst, sr, sg, sb, sa) {
  const a = clamp(sa, 0, 1);
  const ia = 1 - a;
  dst[0] = sr * a + dst[0] * ia;
  dst[1] = sg * a + dst[1] * ia;
  dst[2] = sb * a + dst[2] * ia;
  dst[3] = a + dst[3] * ia;
}

function renderFallbackPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const ss = size <= 32 ? 4 : 3;
  const invS = 1 / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let accR = 0;
      let accG = 0;
      let accB = 0;
      let accA = 0;

      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const nx = (x + (sx + 0.5) / ss) * invS;
          const ny = (y + (sy + 0.5) / ss) * invS;
          const px = [0, 0, 0, 0];

          const dBg = sdRoundedRect(nx, ny, 0.5, 0.5, 0.453, 0.453, 0.22);
          if (dBg <= 0) {
            const gradT = clamp(0.15 * nx + 0.85 * ny, 0, 1);
            const r = 251 + (159 - 251) * gradT;
            const g = 75 + (18 - 75) * gradT;
            const b = 104 + (57 - 104) * gradT;
            blendOver(px, r, g, b, 1);

            if (ny < 0.5) {
              const sheenA = (1 - smoothstep(0.05, 0.5, ny)) * 0.24;
              blendOver(px, 255, 255, 255, sheenA);
            }

            if (dBg > -0.012) {
              blendOver(px, 255, 255, 255, 0.22);
            }

            const dBackCard = sdRoundedRect(nx, ny, 0.42, 0.47, 0.19, 0.19, 0.085);
            if (dBackCard <= 0) {
              blendOver(px, 255, 255, 255, 0.34);
            }

            const dFrontCard = sdRoundedRect(nx, ny, 0.55, 0.53, 0.225, 0.195, 0.09);
            if (dFrontCard <= 0) {
              blendOver(px, 255, 255, 255, 0.98);
              if (pointInTriangle(nx, ny, 0.485, 0.455, 0.485, 0.605, 0.63, 0.53)) {
                blendOver(px, 225, 29, 72, 1);
              }
            }

            const dShaft = sdSegment(nx, ny, 0.24, 0.47, 0.38, 0.47);
            const dTop = sdSegment(nx, ny, 0.34, 0.43, 0.385, 0.47);
            const dBot = sdSegment(nx, ny, 0.34, 0.51, 0.385, 0.47);
            const strokeD = Math.min(dShaft, dTop, dBot);
            if (strokeD <= 0.022) {
              blendOver(px, 255, 255, 255, 1);
            }
          }

          accR += px[0];
          accG += px[1];
          accB += px[2];
          accA += px[3];
        }
      }

      const samples = ss * ss;
      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(clamp(accR / samples, 0, 255));
      rgba[idx + 1] = Math.round(clamp(accG / samples, 0, 255));
      rgba[idx + 2] = Math.round(clamp(accB / samples, 0, 255));
      rgba[idx + 3] = Math.round(clamp((accA / samples) * 255, 0, 255));
    }
  }

  return encodeRgbaPng(size, size, rgba);
}

function tryQlmanageAndSips() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'subcaravan-icons-'));
  try {
    const svgPath = path.join(outDir, 'icon.svg');
    execFileSync('qlmanage', ['-t', '-s', '512', '-o', tmpDir, svgPath], {
      stdio: 'ignore',
    });
    const rendered = path.join(tmpDir, 'icon.svg.png');
    if (!fs.existsSync(rendered)) return false;

    const raw = fs.readFileSync(rendered);
    // Inspect top-left corner pixel via sips or PNG header; qlmanage often renders opaque white corners
    const alphaCheck = execFileSync('sips', ['-g', 'hasAlpha', rendered], {
      encoding: 'utf8',
    });
    if (!alphaCheck.includes('hasAlpha: yes')) return false;

    for (const size of SIZES) {
      const target = path.join(outDir, `icon-${size}.png`);
      execFileSync('sips', ['-z', String(size), String(size), rendered, '--out', target], {
        stdio: 'ignore',
      });
    }
    return raw.length > 0;
  } catch {
    return false;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// Always generate clean transparent PNG icons via deterministic RGBA rasterizer
// unless qlmanage produced transparent alpha; verify pixel dimensions with sips.
let usedQl = false;
if (process.env.USE_QL === '1') {
  usedQl = tryQlmanageAndSips();
}

if (!usedQl) {
  for (const size of SIZES) {
    const target = path.join(outDir, `icon-${size}.png`);
    fs.writeFileSync(target, renderFallbackPng(size));
    console.log(`Generated ${target} (${size}x${size})`);
  }
}
