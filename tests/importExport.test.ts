import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import {
  exportJobReportCsv,
  exportToCsv,
  exportToJson,
  exportToOpml,
  importFromText,
  parseCsvChannels,
  parseJsonChannels,
  parseOpmlChannels,
  parseTakeoutZipBytes,
  snapshotSlug,
} from '../src/lib/importExport';
import type { ChannelRecord, Snapshot, TransferJob } from '../src/lib/types';

const SAMPLE_CHANNELS: ChannelRecord[] = [
  {
    channelId: 'UCBJycsmduvYEL83R_U4JriQ',
    handle: '@mkbhd',
    title: 'Marques Brownlee',
    bell: 'all',
  },
  {
    channelId: 'UCXuqSBlHAE6Xw-yeJA0Tunw',
    handle: '@linustechtips',
    title: 'Linus, Tech & "Tips"',
    bell: 'personalized',
  },
];

describe('importExport', () => {
  it('keeps Unicode snapshot filenames and trims separators even at the length limit', () => {
    expect(snapshotSlug('Backup before unsubscribing (1)')).toBe('backup-before-unsubscribing-1');
    expect(snapshotSlug('!! العربية  हिन्दी / 日本語 !!')).toBe('العربية-हिन्दी-日本語');
    expect(snapshotSlug('...?!')).toBe('snapshot');
    expect(snapshotSlug('')).toBe('snapshot');
    expect(snapshotSlug(`${'a'.repeat(31)} b`)).toBe('a'.repeat(31));
    expect(snapshotSlug('𠀀'.repeat(33))).toBe('𠀀'.repeat(32));
  });

  it('parses RFC-4180 CSV with BOM, quotes, and embedded commas', () => {
    const csv = `\uFEFFChannel Id,Channel Url,Channel Title\r\nUCBJycsmduvYEL83R_U4JriQ,http://www.youtube.com/channel/UCBJycsmduvYEL83R_U4JriQ,Marques Brownlee\r\nUCXuqSBlHAE6Xw-yeJA0Tunw,http://www.youtube.com/channel/UCXuqSBlHAE6Xw-yeJA0Tunw,"Linus, Tech & ""Tips"""\r\n`;
    const parsed = parseCsvChannels(csv);
    expect(parsed).toHaveLength(2);
    expect(parsed[1]?.title).toBe('Linus, Tech & "Tips"');
    expect(parsed[0]?.channelId).toBe('UCBJycsmduvYEL83R_U4JriQ');
  });

  it('imports localized Google Takeout zip regardless of folder names', () => {
    const csv = [
      'Channel Id,Channel Url,Channel Title',
      'UCBJycsmduvYEL83R_U4JriQ,http://www.youtube.com/channel/UCBJycsmduvYEL83R_U4JriQ,Marques Brownlee',
      'UCXuqSBlHAE6Xw-yeJA0Tunw,http://www.youtube.com/channel/UCXuqSBlHAE6Xw-yeJA0Tunw,Linus Tech Tips',
    ].join('\n');

    const zipBytes = zipSync({
      'Takeout/YouTube und YouTube Music/Abos/subscriptions.csv': strToU8(csv),
    });

    const result = parseTakeoutZipBytes(zipBytes);
    expect(result.source).toBe('takeout-zip');
    expect(result.channels).toHaveLength(2);
    expect(result.channels.map((c) => c.channelId)).toEqual([
      'UCBJycsmduvYEL83R_U4JriQ',
      'UCXuqSBlHAE6Xw-yeJA0Tunw',
    ]);
  });

  it('round-trips CSV, JSON, and OPML exports cleanly', () => {
    const csvOut = exportToCsv(SAMPLE_CHANNELS);
    const fromCsv = parseCsvChannels(csvOut);
    expect(fromCsv).toHaveLength(2);
    expect(fromCsv[1]?.title).toBe('Linus, Tech & "Tips"');
    expect(fromCsv[0]?.bell).toBe('all');

    const snapshot: Snapshot = {
      id: 'snap-1',
      name: 'Main Backup',
      createdAt: 1700000000000,
      source: 'capture',
      channels: SAMPLE_CHANNELS,
    };
    const jsonOut = exportToJson(snapshot);
    const fromJson = parseJsonChannels(jsonOut);
    expect(fromJson).toHaveLength(2);
    expect(fromJson[0]?.handle).toBe('@mkbhd');

    const opmlOut = exportToOpml(SAMPLE_CHANNELS, 'My Subs');
    expect(opmlOut).toContain(
      'https://www.youtube.com/feeds/videos.xml?channel_id=UCBJycsmduvYEL83R_U4JriQ',
    );
    const fromOpml = parseOpmlChannels(opmlOut);
    expect(fromOpml).toHaveLength(2);
    expect(fromOpml[1]?.title).toBe('Linus, Tech & "Tips"');
  });

  it('extracts UC IDs, @handles, and URLs from pasted text', () => {
    const raw = `
      @mkbhd, https://www.youtube.com/@Veritasium
      https://www.youtube.com/channel/UCXuqSBlHAE6Xw-yeJA0Tunw
      UC2C_jShtL725hvbm1arSV9w
    `;
    const parsed = importFromText(raw);
    expect(parsed).toHaveLength(4);
    expect(parsed.map((c) => c.channelId)).toContain('@mkbhd');
    expect(parsed.map((c) => c.channelId)).toContain('@veritasium');
    expect(parsed.map((c) => c.channelId)).toContain('UCXuqSBlHAE6Xw-yeJA0Tunw');
  });

  it('exports job outcome report CSV', () => {
    const job: TransferJob = {
      id: 'job-1',
      action: 'subscribe',
      status: 'completed',
      createdAt: 1,
      startedAt: 1,
      bellSync: 'keep-default',
      pacing: {
        preset: 'safe',
        minDelayMs: 1800,
        maxDelayMs: 3500,
        batchPauseEvery: 25,
        batchPauseMs: 15000,
      },
      cursor: 1,
      items: [
        {
          channel: SAMPLE_CHANNELS[0]!,
          status: 'failed',
          errorCode: 'NOT_FOUND',
          errorMessage: 'Channel terminated',
          attempts: 1,
        },
      ],
    };
    const csv = exportJobReportCsv(job);
    expect(csv).toContain('NOT_FOUND');
    expect(csv).toContain('Channel terminated');
  });
});
