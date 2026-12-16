import { afterEach, describe, expect, it, vi } from 'vitest';
import { classifyInnerTubeError } from '../src/lib/youtube/innertubeParser';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  document.title = '';
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
});

describe('Localized extension messages', () => {
  it('falls back to English without an extension API and preserves literal user data', async () => {
    const { localizeDocument, channelCount, t, formatNumber } = await import('../src/lib/i18n');
    localizeDocument('workspaceTitle');
    expect(document.documentElement.lang).toBe('en');
    expect(document.dir).toBe('ltr');
    expect(document.title).toBe('SubCaravan Workspace');
    expect(channelCount(1)).toBe('1 channel');
    expect(channelCount(2)).toBe('2 channels');
    expect(formatNumber(12345)).toBe('12,345');
    expect(t('importSuccess', '1 channel', '$1-<test>.csv')).toBe(
      'Imported 1 channel from $1-<test>.csv and saved a snapshot.',
    );
  });

  it('keeps the English fallback LTR when the browser UI is RTL', async () => {
    const messages: Record<string, string> = { '@@bidi_dir': 'rtl', languageTag: 'en' };
    vi.stubGlobal('chrome', { i18n: { getMessage: (key: string) => messages[key] ?? '' } });
    const { localizeDocument } = await import('../src/lib/i18n');
    localizeDocument('welcomeTitle');
    expect(document.documentElement.lang).toBe('en');
    expect(document.dir).toBe('ltr');
  });

  it('formats cooldowns in hours, minutes and seconds without empty units', async () => {
    const { formatDurationMs } = await import('../src/lib/runtime');
    expect(formatDurationMs(-1)).toBe('0 sec');
    expect(formatDurationMs(61000)).toBe('1 min, 1 sec');
    expect(formatDurationMs(15 * 60000)).toBe('15 min');
    expect(formatDurationMs(3599500)).toBe('1 hr');
    expect(formatDurationMs(3661000)).toBe('1 hr, 1 min, 1 sec');
    expect(formatDurationMs(86400000)).toBe('24 hr');
  });

  it('isolates the account and count in saved capture titles without rewriting the name', async () => {
    const { formatSnapshotName, isolate } = await import('../src/lib/i18n');
    const snapshot = {
      source: 'capture',
      accountName: 'Personal · One',
      name: 'Personal · One · 4 قنوات',
    } as const;
    expect(formatSnapshotName(snapshot)).toBe(
      `${isolate('Personal · One')} · ${isolate('4 قنوات')}`,
    );
    expect(snapshot.name).toBe('Personal · One · 4 قنوات');
    expect(formatSnapshotName({ ...snapshot, source: 'json' })).toBe(isolate(snapshot.name));
    expect(formatSnapshotName({ ...snapshot, name: 'Custom · title' })).toBe(
      isolate('Custom · title'),
    );
  });

  it('uses Chrome substitutions and falls back if a message is missing', async () => {
    const getMessage = vi.fn((name: string) => (name === 'selection' ? 'Selección · 1 de 5' : ''));
    vi.stubGlobal('chrome', { i18n: { getMessage } });
    const { t } = await import('../src/lib/i18n');
    expect(t('selection', 1, 5)).toBe('Selección · 1 de 5');
    expect(getMessage).toHaveBeenCalledWith('selection', ['1', '5']);
    expect(t('deleteNamed', 'α')).toBe('Delete α');
  });

  it('keeps grapheme clusters intact in avatar initials and respects local casing', async () => {
    vi.stubGlobal('chrome', { i18n: { getMessage: () => 'tr' } });
    const { nameInitial } = await import('../src/lib/i18n');
    expect(nameInitial(' istanbul')).toBe('İ');
    expect(nameInitial('हिन्दी')).toBe('हि');
    expect(nameInitial('👩🏽‍💻 Dev')).toBe('👩🏽‍💻');
    expect(nameInitial('')).toBe('');
  });

  it.each([
    ['pl', [1, 2, 5, 12, 22], ['1 kanał', '2 kanały', '5 kanałów', '12 kanałów', '22 kanały']],
    ['ru', [1, 2, 11, 21], ['1 канал', '2 канала', '11 каналов', '21 канал']],
    ['ar', [0, 1, 2, 3, 11, 100], ['0 قناة', '1 قناة', '2 قناة', '3 قنوات', '11 قناة', '100 قناة']],
  ] as const)(
    'selects the correct plural forms and direction for %s',
    async (locale, counts, expected) => {
      const { default: messages } = await import(`../public/_locales/${locale}/messages.json`);
      vi.stubGlobal('chrome', {
        i18n: {
          getMessage: (name: string, args: string[] = []) =>
            messages[name].message.replace('$COUNT$', args[0] ?? ''),
        },
      });
      const i18n = await import('../src/lib/i18n');
      i18n.localizeDocument('welcomeTitle');
      expect(document.documentElement.lang).toBe(locale);
      expect(document.dir).toBe(locale === 'ar' ? 'rtl' : 'ltr');
      expect(document.title).toBe(messages.welcomeTitle.message);
      const digits = new Intl.NumberFormat(locale);
      expect(counts.map(i18n.channelCount)).toEqual(
        expected.map((message) => message.replace(/^\d+/, (value) => digits.format(Number(value)))),
      );
    },
  );

  it('localizes page failures in the extension context and rejects unknown page messages', async () => {
    const { bridgeError } = await import('../src/lib/i18n');
    const error = classifyInnerTubeError(503, '');
    expect(error.code).toBe('NETWORK');
    expect(bridgeError(error)).toContain('503');
    expect(bridgeError({ ...error, errorKey: 'appName' as never })).toBe('Operation failed.');
  });
});
