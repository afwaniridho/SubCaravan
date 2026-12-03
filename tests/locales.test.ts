import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const LOCALES_DIR = path.resolve(process.cwd(), 'public', '_locales');
const EXPECTED_LOCALES = ['de', 'en', 'es', 'fr', 'id', 'ja', 'ko', 'pt_BR', 'tr', 'zh_CN'];

interface MessagesBundle {
  appName: { message: string };
  appShortName: { message: string };
  appDesc: { message: string };
  actionTitle: { message: string };
}

describe('Chrome Web Store _locales bundles', () => {
  it('ships all 10 expected locale directories', () => {
    const actual = fs
      .readdirSync(LOCALES_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    expect(actual).toEqual(EXPECTED_LOCALES);
  });

  for (const locale of EXPECTED_LOCALES) {
    it(`validates CWS length limits and required keys for ${locale}`, () => {
      const filePath = path.join(LOCALES_DIR, locale, 'messages.json');
      const bundle = JSON.parse(fs.readFileSync(filePath, 'utf8')) as MessagesBundle;

      expect(bundle.appName?.message?.trim().length).toBeGreaterThan(10);
      expect(bundle.appName.message.length).toBeLessThanOrEqual(75);
      expect(bundle.appName.message).toContain('SubCaravan');
      expect(bundle.appName.message).toContain('YouTube™');

      expect(bundle.appShortName?.message).toBe('SubCaravan');
      expect(bundle.appShortName.message.length).toBeLessThanOrEqual(12);

      expect(bundle.appDesc?.message?.trim().length).toBeGreaterThan(30);
      expect(bundle.appDesc.message.length).toBeLessThanOrEqual(132);

      expect(bundle.actionTitle?.message?.trim().length).toBeGreaterThan(3);
    });
  }
});
