import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import arabic from '../public/_locales/ar/messages.json';
import spanish from '../public/_locales/es/messages.json';
import { languageNames } from '../src/lib/languages';
import { UserSettingsSchema } from '../src/lib/types';

afterEach(() => {
  vi.unstubAllGlobals();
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
  const { STORAGE_KEYS, DEFAULT_SETTINGS, watchSettings } = await import('../src/lib/storage');
  const { getLocale, t } = await import('../src/lib/i18n');
  const key = STORAGE_KEYS.settings;
  get.mockResolvedValueOnce({ [key]: { ...DEFAULT_SETTINGS, language: 'ar' } });
  const first = Promise.withResolvers<Response>();
  fetch.mockReturnValueOnce(first.promise);
  const applied: string[] = [];
  const ready = watchSettings(() => applied.push(getLocale()));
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
