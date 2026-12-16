import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import arabic from '../public/_locales/ar/messages.json';
import spanish from '../public/_locales/es/messages.json';
import { languageNames } from '../src/lib/languages';
import { UserSettingsSchema } from '../src/lib/types';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

function stubBrowser() {
  const getMessage = vi.fn((key: keyof typeof spanish) => spanish[key].message);
  const get = vi.fn();
  const addListener = vi.fn();
  vi.stubGlobal('chrome', {
    runtime: { getURL: (path: string) => `chrome-extension://test/${path}` },
    i18n: { getMessage },
    storage: { local: { get }, onChanged: { addListener } },
  });
  const fetch = vi.fn(async (url: string) => {
    const file = new URL(url);
    return Response.json(JSON.parse(readFileSync(`public${file.pathname}`, 'utf8')));
  });
  vi.stubGlobal('fetch', fetch);
  return { fetch, get, addListener };
}

it('keeps existing settings when a language preference is missing or invalid', async () => {
  const { DEFAULT_SETTINGS } = await import('../src/lib/storage');
  const { language, ...legacy } = { ...DEFAULT_SETTINGS, theme: 'dark', defaultPacing: 'balanced' };
  expect(language).toBe('auto');
  for (const value of [undefined, null, 'xx', '../en']) {
    expect(UserSettingsSchema.parse({ ...legacy, language: value })).toEqual({
      ...legacy,
      language: 'auto',
    });
  }
});

it('loads every override from its packaged catalog and returns to the browser language', async () => {
  const { fetch } = stubBrowser();
  const { getLocale, setLanguage, t } = await import('../src/lib/i18n');
  expect(getLocale()).toBe('es');
  const { DEFAULT_SETTINGS } = await import('../src/lib/storage');
  for (const language of Object.keys(languageNames)) {
    const settings = UserSettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      language,
    });
    await setLanguage(settings.language);
    expect(getLocale()).toBe(language);
    const path = `_locales/${language.replace('-', '_')}/messages.json`;
    if (language !== 'en')
      expect(fetch).toHaveBeenLastCalledWith(`chrome-extension://test/${path}`);
    expect(t('language')).toBe(JSON.parse(readFileSync(`public/${path}`, 'utf8')).language.message);
  }
  await setLanguage('en');
  expect(t('settings')).toBe('Settings');
  await setLanguage('auto');
  expect(getLocale()).toBe('es');
  expect(t('settings')).toBe(spanish.settings.message);
  expect(fetch).toHaveBeenCalledTimes(18);
});

it('refreshes formatting, plurals, and casing when the selected language changes', async () => {
  stubBrowser();
  const { setLanguage, t, formatNumber, channelCount, nameInitial } = await import(
    '../src/lib/i18n'
  );
  await setLanguage('en');
  expect(channelCount(3)).toBe('3 channels');
  expect(formatNumber(12345)).toBe('12,345');
  expect(nameInitial('istanbul')).toBe('I');
  await setLanguage('tr');
  expect(nameInitial('istanbul')).toBe('İ');
  await setLanguage('ar');
  expect(channelCount(3)).toBe(
    arabic.channelCountFew.message.replace('$COUNT$', new Intl.NumberFormat('ar').format(3)),
  );
  await setLanguage('es');
  expect(formatNumber(12345)).toBe('12.345');
  expect(t('importSuccess', channelCount(2), '$1.csv')).toBe(
    'Se guardó una copia de $1.csv con 2 canales.',
  );
});

it('falls back to English if the selected catalog is unavailable', async () => {
  const { fetch } = stubBrowser();
  const { setLanguage, getLocale, t } = await import('../src/lib/i18n');
  fetch.mockRejectedValueOnce(new Error('Unavailable'));
  await setLanguage('fr');
  expect(getLocale()).toBe('en');
  expect(t('settings')).toBe('Settings');
});

it('applies saved settings at startup and orders later changes even during a slow load', async () => {
  const { get, fetch, addListener } = stubBrowser();
  const { STORAGE_KEYS, DEFAULT_SETTINGS } = await import('../src/lib/storage');
  const { getLocale, t } = await import('../src/lib/i18n');
  const key = STORAGE_KEYS.settings;
  get.mockResolvedValueOnce({ [key]: { ...DEFAULT_SETTINGS, language: 'ar' } });
  const first = Promise.withResolvers<Response>();
  fetch.mockReturnValueOnce(first.promise);
  const applied: string[] = [];
  const { startSettingsSync } = await import('../src/lib/settingsSync');
  const { ready } = startSettingsSync(() => {
    applied.push(getLocale());
  });
  const changed = addListener.mock.calls[0]![0];
  changed({ [key]: {} }, 'sync');
  changed({ [STORAGE_KEYS.snapshots]: {} }, 'local');
  get.mockResolvedValueOnce({ [key]: { ...DEFAULT_SETTINGS, language: 'en' } });
  changed({ [key]: {} }, 'local');
  first.resolve(Response.json(arabic));
  await ready();
  expect(applied).toEqual(['ar', 'en']);
  expect(t('settings')).toBe('Settings');
  get.mockResolvedValueOnce({});
  changed({ [key]: { newValue: undefined } }, 'local');
  await ready();
  expect(getLocale()).toBe('es');
  expect(get).toHaveBeenCalledTimes(3);
});

it('repairs invalid delay values without resetting unrelated preferences', async () => {
  const { DEFAULT_SETTINGS } = await import('../src/lib/storage');
  const saved = { ...DEFAULT_SETTINGS, language: 'fr', theme: 'dark', defaultPacing: 'balanced' };
  for (const [input, expected] of [
    [70000, 60000],
    [1800.5, 1801],
    [-1, 250],
    [250, 250],
    [60000, 60000],
  ]) {
    expect(
      UserSettingsSchema.parse({ ...saved, customMinDelayMs: input, customMaxDelayMs: input }),
    ).toEqual({ ...saved, customMinDelayMs: expected, customMaxDelayMs: expected });
  }
  expect(
    UserSettingsSchema.parse({ ...saved, customMinDelayMs: null, customMaxDelayMs: 'bad' }),
  ).toEqual(saved);
});

it('merges rapid edits into the latest stored settings and saves valid delays', async () => {
  const { DEFAULT_SETTINGS, STORAGE_KEYS, updateSettings } = await import('../src/lib/storage');
  const key = STORAGE_KEYS.settings;
  const data = { [key]: { ...DEFAULT_SETTINGS, theme: 'dark' } };
  const backend = {
    get: async () => ({ ...data }),
    set: async (items: Record<string, unknown>) => {
      Object.assign(data, items);
    },
    remove: vi.fn(),
  };
  let pending = Promise.resolve();
  const request = vi.fn((name: string, write: () => Promise<void>) => {
    expect(name).toBe(key);
    pending = pending.then(write);
    return pending;
  });
  vi.stubGlobal('navigator', { locks: { request } });
  await Promise.all([
    updateSettings({ language: 'ja' }, backend),
    updateSettings({ notifyOnComplete: false }, backend),
    updateSettings({ customMinDelayMs: 70000, customMaxDelayMs: 1800.5 }, backend),
  ]);
  expect(data[key]).toMatchObject({
    language: 'ja',
    theme: 'dark',
    notifyOnComplete: false,
    customMinDelayMs: 60000,
    customMaxDelayMs: 1801,
  });
});

it('continues applying language changes after a settings callback fails', async () => {
  const { get, addListener } = stubBrowser();
  const { STORAGE_KEYS } = await import('../src/lib/storage');
  const { startSettingsSync } = await import('../src/lib/settingsSync');
  const { getLocale } = await import('../src/lib/i18n');
  const key = STORAGE_KEYS.settings;
  get.mockResolvedValueOnce({}).mockResolvedValueOnce({ [key]: { language: 'ar' } });
  const error = new Error('failed to render');
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const apply = vi.fn().mockRejectedValueOnce(error);
  const { ready } = startSettingsSync(apply);
  await ready();
  expect(log).toHaveBeenCalledWith(expect.any(String), error);
  addListener.mock.calls[0]![0]({ [key]: {} }, 'local');
  await ready();
  expect(getLocale()).toBe('ar');
  expect(apply).toHaveBeenCalledTimes(2);
});
