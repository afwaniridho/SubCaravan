// @vitest-environment node

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { languageNames } from '../src/lib/languages';
import config from '../wxt.config';

const LOCALES_DIR = path.resolve(process.cwd(), 'public', '_locales');
const EXPECTED_LOCALES = [
  'ar',
  'de',
  'en',
  'es',
  'fr',
  'hi',
  'id',
  'it',
  'ja',
  'ko',
  'nl',
  'pl',
  'pt_BR',
  'ru',
  'th',
  'tr',
  'vi',
  'zh_CN',
  'zh_TW',
];

interface Message {
  message: string;
  placeholders?: Record<string, { content: string }>;
}

function readBundle(locale: string): Record<string, Message> {
  return JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, locale, 'messages.json'), 'utf8'));
}

const english = readBundle('en');

describe('Extension localization', () => {
  it('keeps English as the Chrome default and localizes the manifest and toolbar', async () => {
    const manifest = await (typeof config.manifest === 'function'
      ? config.manifest({
          browser: 'chrome',
          command: 'build',
          mode: 'production',
          manifestVersion: 3,
        })
      : config.manifest);
    expect(manifest).toMatchObject({
      default_locale: 'en',
      name: '__MSG_appName__',
      short_name: '__MSG_appShortName__',
      description: '__MSG_appDesc__',
      action: { default_title: '__MSG_actionTitle__' },
    });
  });

  it('ships English and all 18 supported translations', () => {
    const actual = fs
      .readdirSync(LOCALES_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    expect(actual).toEqual(EXPECTED_LOCALES);
    expect(
      Object.keys(languageNames)
        .map((tag) => tag.replace('-', '_'))
        .sort(),
    ).toEqual(actual);
  });

  it('uses unique case-insensitive Chrome message names', () => {
    const names = Object.keys(english);
    expect(new Set(names.map((key) => key.toLowerCase())).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^[a-zA-Z0-9_]+$/);
  });

  it('keeps the leading dot of file extensions left-to-right in Arabic copy', () => {
    for (const [key, { message }] of Object.entries(readBundle('ar'))) {
      expect(message, key).not.toMatch(/(?<![\u200e\u2066])\.(?:zip|csv|json|opml)\b/i);
      expect(message, key).not.toMatch(/\.(?:zip|csv|json|opml)\.$/i);
    }
  });

  it.each(EXPECTED_LOCALES)('validates store metadata and language tag for %s', (locale) => {
    const { appName, appShortName, appDesc, actionTitle, languageTag } = readBundle(locale);
    expect(languageTag?.message).toBe(locale.replace('_', '-'));
    expect(appName!.message.trim().length).toBeGreaterThan(10);
    expect(appName!.message.length).toBeLessThanOrEqual(75);
    expect(appName!.message).toContain('SubCaravan');
    expect(appName!.message).toContain('YouTube™');
    expect(appShortName!.message).toBe('SubCaravan');
    expect(appShortName!.message.length).toBeLessThanOrEqual(12);
    expect(appDesc!.message.trim().length).toBeGreaterThan(30);
    expect(appDesc!.message.length).toBeLessThanOrEqual(132);
    expect(actionTitle!.message.trim().length).toBeGreaterThan(3);
  });

  it.each(EXPECTED_LOCALES)(
    'includes every message and its named substitutions in %s',
    (locale) => {
      const bundle = readBundle(locale);
      expect(Object.keys(bundle).sort()).toEqual(Object.keys(english).sort());
      for (const [key, { message, placeholders }] of Object.entries(bundle)) {
        expect(message.trim(), key).not.toBe('');
        expect(placeholders, key).toEqual(english[key]!.placeholders);
        const names = Object.keys(placeholders ?? {});
        const used = Array.from(message.matchAll(/\$(\w+)\$/g), (match) => match[1]!.toLowerCase());
        expect(used.sort(), key).toEqual(names.sort());
        expect(message.replace(/\$\w+\$/g, ''), key).not.toMatch(/[${}]|__MSG_/);
        const positions = Object.values(placeholders ?? {}).map(({ content }) => content);
        expect(positions.sort(), key).toEqual(names.map((_, index) => `$${index + 1}`));
      }
      if (locale !== 'en') {
        for (const key of [
          'captureActive',
          'compareAccount',
          'welcomeHeading',
          'clearBody',
          'errNoTab',
          'readyBody',
        ]) {
          expect(bundle[key]?.message, key).not.toBe(english[key]!.message);
        }
      }
    },
  );
});
