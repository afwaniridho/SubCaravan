import { strFromU8, unzipSync } from 'fflate';
import { dedupeChannels, isCanonicalChannelId, normalizeHandle } from './diff';
import { type ErrorKey, t } from './i18n';
import type { BellPreference, ChannelRecord, Snapshot, SnapshotSource, TransferJob } from './types';

export class ImportError extends Error {
  constructor(readonly errorKey: ErrorKey) {
    super(t(errorKey));
  }
}

export interface ImportResult {
  channels: ChannelRecord[];
  source: SnapshotSource;
  warnings: string[];
}

/**
 * Parses RFC-4180 CSV text handling UTF-8 BOM, CRLF/LF, quoted fields, and escaped quotes.
 */
export function parseCsvRows(text: string): string[][] {
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (input[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

function parseBellValue(raw?: string): BellPreference | undefined {
  if (!raw) return undefined;
  const v = raw.trim().toLowerCase();
  if (v === 'all' || v === 'personalized' || v === 'none' || v === 'unknown') {
    return v;
  }
  return undefined;
}

function extractIdFromUrl(url: string): { channelId?: string; handle?: string } {
  const ucMatch = url.match(/\/channel\/(UC[a-zA-Z0-9_-]{22})/i);
  if (ucMatch?.[1]) return { channelId: ucMatch[1] };

  const rssMatch = url.match(/[?&]channel_id=(UC[a-zA-Z0-9_-]{22})/i);
  if (rssMatch?.[1]) return { channelId: rssMatch[1] };

  const handleMatch = url.match(/youtube\.com\/(@[a-zA-Z0-9._-]+)/i);
  if (handleMatch?.[1]) return { handle: normalizeHandle(handleMatch[1]) };

  return {};
}

export function parseCsvChannels(csvText: string): ChannelRecord[] {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) return [];

  const firstRow = rows[0]!.map((c) => c.trim().toLowerCase());
  const looksLikeHeader =
    firstRow.some((c) => c.includes('channel id') || c === 'channelid' || c === 'id') ||
    firstRow.some((c) => c.includes('title') || c.includes('url'));

  let idIdx = 0;
  let urlIdx = 1;
  let titleIdx = 2;
  let handleIdx = 3;
  let bellIdx = 4;
  let startRow = 0;

  if (looksLikeHeader) {
    startRow = 1;
    const foundId = firstRow.findIndex(
      (c) => c === 'channel id' || c === 'channelid' || c === 'id',
    );
    const foundUrl = firstRow.findIndex((c) => c.includes('url'));
    const foundTitle = firstRow.findIndex((c) => c.includes('title') || c === 'name');
    const foundHandle = firstRow.findIndex((c) => c.includes('handle'));
    const foundBell = firstRow.findIndex((c) => c.includes('bell') || c.includes('notification'));

    if (foundId !== -1) idIdx = foundId;
    if (foundUrl !== -1) urlIdx = foundUrl;
    if (foundTitle !== -1) titleIdx = foundTitle;
    if (foundHandle !== -1) handleIdx = foundHandle;
    if (foundBell !== -1) bellIdx = foundBell;
  }

  const channels: ChannelRecord[] = [];
  for (let i = startRow; i < rows.length; i++) {
    const r = rows[i]!;
    const rawId = (r[idIdx] ?? '').trim();
    const rawUrl = (r[urlIdx] ?? '').trim();
    const rawTitle = (r[titleIdx] ?? '').trim();
    const rawHandle = (r[handleIdx] ?? '').trim();
    const rawBell = (r[bellIdx] ?? '').trim();

    const fromUrl = rawUrl ? extractIdFromUrl(rawUrl) : {};
    const channelId = isCanonicalChannelId(rawId)
      ? rawId
      : (fromUrl.channelId ?? (rawId.startsWith('@') ? normalizeHandle(rawId)! : rawId));

    const handle =
      normalizeHandle(rawHandle) ??
      fromUrl.handle ??
      (rawId.startsWith('@') ? normalizeHandle(rawId) : undefined);

    const identifier = channelId || handle;
    if (!identifier) continue;

    channels.push({
      channelId: identifier,
      handle,
      title: rawTitle || handle || identifier,
      bell: parseBellValue(rawBell),
    });
  }

  return dedupeChannels(channels);
}

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseOpmlChannels(opmlText: string): ChannelRecord[] {
  const channels: ChannelRecord[] = [];
  const outlineRegex = /<outline\b([^>]*?)\/?>/gi;
  const attrRegex = /([a-zA-Z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')/g;

  for (const match of opmlText.matchAll(outlineRegex)) {
    const attrsStr = match[1] ?? '';
    const attrs: Record<string, string> = {};
    for (const attrMatch of attrsStr.matchAll(attrRegex)) {
      const key = (attrMatch[1] ?? '').toLowerCase();
      const val = decodeXmlEntities(attrMatch[3] ?? attrMatch[4] ?? '');
      if (key) attrs[key] = val;
    }

    const xmlUrl = attrs.xmlurl ?? '';
    const htmlUrl = attrs.htmlurl ?? '';
    const fromXml = xmlUrl ? extractIdFromUrl(xmlUrl) : {};
    const fromHtml = htmlUrl ? extractIdFromUrl(htmlUrl) : {};
    const channelId = fromXml.channelId ?? fromHtml.channelId;
    const handle = fromXml.handle ?? fromHtml.handle;
    const fallbackId = channelId ?? handle;
    if (!fallbackId) continue;

    const title = (attrs.title ?? attrs.text ?? fallbackId).trim();
    channels.push({
      channelId: fallbackId,
      handle,
      title: title || fallbackId,
    });
  }

  return dedupeChannels(channels);
}

export function parseJsonChannels(jsonText: string): ChannelRecord[] {
  const parsed: unknown = JSON.parse(jsonText);

  const list = Array.isArray(parsed)
    ? parsed
    : typeof parsed === 'object' &&
        parsed !== null &&
        Array.isArray((parsed as { channels?: unknown }).channels)
      ? (parsed as { channels: unknown[] }).channels
      : null;

  if (!list) {
    throw new ImportError('errJsonFormat');
  }

  const channels: ChannelRecord[] = [];
  for (const item of list) {
    if (typeof item === 'string') {
      const extracted = importFromText(item);
      channels.push(...extracted);
      continue;
    }
    if (typeof item === 'object' && item !== null) {
      const obj = item as Record<string, unknown>;
      const rawId = typeof obj.channelId === 'string' ? obj.channelId.trim() : '';
      const rawHandle = typeof obj.handle === 'string' ? normalizeHandle(obj.handle) : undefined;
      const rawTitle = typeof obj.title === 'string' ? obj.title.trim() : '';
      const rawAvatar = typeof obj.avatarUrl === 'string' ? obj.avatarUrl.trim() : undefined;
      const rawBell = typeof obj.bell === 'string' ? parseBellValue(obj.bell) : undefined;
      const id = rawId || rawHandle;
      if (id) {
        channels.push({
          channelId: id,
          handle: rawHandle,
          title: rawTitle || rawHandle || id,
          avatarUrl: rawAvatar,
          bell: rawBell,
        });
      }
    }
  }

  return dedupeChannels(channels);
}

export function importFromText(raw: string): ChannelRecord[] {
  const tokens = raw
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const channels: ChannelRecord[] = [];
  for (const token of tokens) {
    if (isCanonicalChannelId(token)) {
      channels.push({ channelId: token, title: token });
      continue;
    }
    if (token.startsWith('@') && token.length > 1) {
      const h = normalizeHandle(token)!;
      channels.push({ channelId: h, handle: h, title: h });
      continue;
    }
    if (/youtube\.com|youtu\.be/i.test(token)) {
      const extracted = extractIdFromUrl(token);
      if (extracted.channelId) {
        channels.push({
          channelId: extracted.channelId,
          handle: extracted.handle,
          title: extracted.handle ?? extracted.channelId,
        });
      } else if (extracted.handle) {
        channels.push({
          channelId: extracted.handle,
          handle: extracted.handle,
          title: extracted.handle,
        });
      }
    }
  }

  return dedupeChannels(channels);
}

export function parseTakeoutZipBytes(bytes: Uint8Array): ImportResult {
  const entries = unzipSync(bytes);
  const paths = Object.keys(entries);

  // Locate subscriptions CSV regardless of Google account locale folder names
  const directCandidates = paths.filter((p) => {
    const lower = p.toLowerCase();
    return (
      !lower.endsWith('/') &&
      (lower.endsWith('/subscriptions.csv') || lower === 'subscriptions.csv')
    );
  });

  const csvCandidates =
    directCandidates.length > 0
      ? directCandidates
      : paths.filter((p) => !p.endsWith('/') && p.toLowerCase().endsWith('.csv'));

  for (const entryPath of csvCandidates) {
    const rawBytes = entries[entryPath];
    if (!rawBytes || rawBytes.length === 0) continue;
    const text = strFromU8(rawBytes);
    const channels = parseCsvChannels(text);
    if (
      channels.length > 0 &&
      channels.some((c) => isCanonicalChannelId(c.channelId) || c.handle)
    ) {
      return {
        channels,
        source: 'takeout-zip',
        warnings: [],
      };
    }
  }

  // Secondary check for JSON or OPML inside an archive
  for (const entryPath of paths) {
    const lower = entryPath.toLowerCase();
    const rawBytes = entries[entryPath];
    if (!rawBytes || rawBytes.length === 0) continue;
    if (lower.endsWith('.json')) {
      try {
        const channels = parseJsonChannels(strFromU8(rawBytes));
        if (channels.length > 0) {
          return { channels, source: 'takeout-zip', warnings: [] };
        }
      } catch {
        // Continue scanning remaining archive entries
      }
    } else if (lower.endsWith('.opml') || lower.endsWith('.xml')) {
      const channels = parseOpmlChannels(strFromU8(rawBytes));
      if (channels.length > 0) {
        return { channels, source: 'takeout-zip', warnings: [] };
      }
    }
  }

  throw new ImportError('errArchive');
}

export async function importFromFile(file: File): Promise<ImportResult> {
  const name = file.name.toLowerCase();

  if (name.endsWith('.zip')) {
    const buf = new Uint8Array(await file.arrayBuffer());
    return parseTakeoutZipBytes(buf);
  }

  const text = await file.text();
  if (name.endsWith('.csv') || name.endsWith('.tsv')) {
    const channels = parseCsvChannels(text);
    if (channels.length === 0) throw new ImportError('errCsv');
    return { channels, source: 'csv', warnings: [] };
  }

  if (name.endsWith('.json')) {
    const channels = parseJsonChannels(text);
    if (channels.length === 0) throw new ImportError('errJson');
    return { channels, source: 'json', warnings: [] };
  }

  if (name.endsWith('.opml') || name.endsWith('.xml')) {
    const channels = parseOpmlChannels(text);
    if (channels.length === 0) throw new ImportError('errOpml');
    return { channels, source: 'opml', warnings: [] };
  }

  const fallback = importFromText(text);
  if (fallback.length > 0) {
    return { channels: fallback, source: 'manual', warnings: [] };
  }

  throw new ImportError('errUnsupported');
}

function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportToCsv(channels: ChannelRecord[]): string {
  const header = ['Channel Id', 'Channel Url', 'Channel Title', 'Handle', 'Bell'].join(',');
  const lines = channels.map((ch) => {
    const url = isCanonicalChannelId(ch.channelId)
      ? `https://www.youtube.com/channel/${ch.channelId}`
      : ch.handle
        ? `https://www.youtube.com/${ch.handle}`
        : '';
    return [
      csvCell(ch.channelId),
      csvCell(url),
      csvCell(ch.title),
      csvCell(ch.handle ?? ''),
      csvCell(ch.bell ?? ''),
    ].join(',');
  });
  return [header, ...lines].join('\n');
}

export function exportToJson(snapshot: Snapshot): string {
  return JSON.stringify(snapshot, null, 2);
}

export function exportToOpml(channels: ChannelRecord[], title = t('opmlTitle')): string {
  const outlines = channels
    .filter((ch) => isCanonicalChannelId(ch.channelId))
    .map((ch) => {
      const safeTitle = escapeXml(ch.title || ch.handle || ch.channelId);
      const xmlUrl = escapeXml(
        `https://www.youtube.com/feeds/videos.xml?channel_id=${ch.channelId}`,
      );
      const htmlUrl = escapeXml(`https://www.youtube.com/channel/${ch.channelId}`);
      return `      <outline text="${safeTitle}" title="${safeTitle}" type="rss" xmlUrl="${xmlUrl}" htmlUrl="${htmlUrl}" />`;
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<opml version="2.0">',
    '  <head>',
    `    <title>${escapeXml(title)}</title>`,
    `    <dateCreated>${new Date().toUTCString()}</dateCreated>`,
    '  </head>',
    '  <body>',
    `    <outline text="${escapeXml(title)}" title="${escapeXml(title)}">`,
    outlines,
    '    </outline>',
    '  </body>',
    '</opml>',
    '',
  ].join('\n');
}

export function exportJobReportCsv(job: TransferJob): string {
  const header = [
    'Channel Id',
    'Handle',
    'Title',
    'Action',
    'Status',
    'Error Code',
    'Error Message',
    'Attempts',
  ].join(',');
  const lines = job.items.map((item) =>
    [
      csvCell(item.channel.channelId),
      csvCell(item.channel.handle ?? ''),
      csvCell(item.channel.title),
      csvCell(job.action),
      csvCell(item.status),
      csvCell(item.errorCode ?? ''),
      csvCell(item.errorMessage ?? ''),
      csvCell(String(item.attempts)),
    ].join(','),
  );
  return [header, ...lines].join('\n');
}

export function snapshotSlug(name: string): string {
  const words = name.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu);
  if (!words) return 'snapshot';
  return Array.from(words.join('-')).slice(0, 32).join('').replace(/-$/, '');
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
