import english from '../../public/_locales/en/messages.json';
import type { LanguagePreference } from './languages';
import type { BellPreference, JobStatus, PacingConfig, Snapshot, SnapshotSource } from './types';

export type MessageKey = keyof typeof english;
export type ErrorKey = Extract<MessageKey, `err${string}`>;

interface Message {
  message: string;
  placeholders?: Record<string, { content: string }>;
}
type Catalog = Record<MessageKey, Message>;
let override: Catalog | undefined;
let browserLocale: string | undefined;
let numbers: Intl.NumberFormat | undefined;
let plurals: Intl.PluralRules | undefined;
let graphemes: Intl.Segmenter | undefined;

export function getLocale(): string {
  if (override) return override.languageTag.message;
  browserLocale ??= globalThis.chrome?.i18n?.getMessage('languageTag') || 'en';
  return browserLocale;
}

// Automatic mode uses Chrome's fallback chain. For an explicit choice, load
// only that catalog from the installed extension.
export async function setLanguage(language: LanguagePreference): Promise<void> {
  if (language === 'auto') {
    if (!override) return;
    override = undefined;
  } else if (language === override?.languageTag.message) {
    return;
  } else if (language === 'en') {
    override = english;
  } else {
    try {
      const path = `_locales/${language.replace('-', '_')}/messages.json`;
      const response = await fetch(chrome.runtime.getURL(path));
      const catalog = response.ok ? await response.json() : null;
      override = catalog?.languageTag?.message === language ? catalog : english;
    } catch {
      override = english;
    }
  }
  numbers = undefined;
  plurals = undefined;
  graphemes = undefined;
}

export function formatNumber(value: number): string {
  numbers ??= new Intl.NumberFormat(getLocale());
  return numbers.format(value);
}

export function nameInitial(name: string): string {
  graphemes ??= new Intl.Segmenter(getLocale(), { granularity: 'grapheme' });
  const first = graphemes.segment(name.trimStart()).containing(0);
  return first?.segment.toLocaleUpperCase(getLocale()) ?? '';
}

export function t(key: MessageKey, ...values: (string | number)[]): string {
  const args = values.map((value) => (typeof value === 'number' ? formatNumber(value) : value));
  if (!override) {
    const localized = globalThis.chrome?.i18n?.getMessage(key, args);
    if (localized) return localized;
  }

  const { message, placeholders }: Message = override?.[key] ?? english[key];
  if (!placeholders) return message;
  return message.replace(/\$(\w+)\$/g, (_, name: string) => {
    const position = placeholders[name.toLowerCase()]!.content.slice(1);
    return args[Number(position) - 1] ?? '';
  });
}

export function accountTitle(title?: string): string {
  return title || t('activeAccount');
}

function isErrorKey(key: unknown): key is ErrorKey {
  return typeof key === 'string' && key.startsWith('err') && Object.hasOwn(english, key);
}

export function formatError({
  errorKey,
  errorArg,
}: {
  errorKey: string;
  errorArg?: string;
}): string {
  // Stored jobs and page responses can come from a previous extension version.
  if (!isErrorKey(errorKey)) return t('errOperation');
  return typeof errorArg === 'string' ? t(errorKey, isolate(errorArg)) : t(errorKey);
}

export function localizeDocument(title: MessageKey): void {
  document.documentElement.lang = getLocale();
  // @@bidi_dir follows the browser UI even when Chrome falls back to our English catalog.
  document.documentElement.dir = getLocale() === 'ar' ? 'rtl' : 'ltr';
  document.title = t(title);
}

const channelForms = {
  zero: 'channelCountZero',
  one: 'channelCountOne',
  two: 'channelCountTwo',
  few: 'channelCountFew',
  many: 'channelCountMany',
  other: 'channelCountOther',
} as const;

export function channelCount(count: number): string {
  plurals ??= new Intl.PluralRules(getLocale());
  return t(channelForms[plurals.select(count)], count);
}

export function formatProgress(done: number, total: number): string {
  return `${formatNumber(done)}/${formatNumber(total)}`;
}

export function formatResults(counts: {
  succeeded: number;
  skipped: number;
  failed: number;
}): string {
  return t('resultSummary', counts.succeeded, counts.skipped, counts.failed);
}

export function formatUnit(
  value: number,
  unit: 'millisecond' | 'second' | 'minute' | 'hour',
): string {
  return new Intl.NumberFormat(getLocale(), { style: 'unit', unit, unitDisplay: 'short' }).format(
    value,
  );
}

export function formatPacingRange({
  minDelayMs,
  maxDelayMs,
}: Pick<PacingConfig, 'minDelayMs' | 'maxDelayMs'>): string {
  return new Intl.NumberFormat(getLocale(), {
    style: 'unit',
    unit: 'second',
    unitDisplay: 'short',
  }).formatRange(minDelayMs / 1000, maxDelayMs / 1000);
}

// Isolate names and filenames from surrounding text in mixed-direction messages.
export function isolate(text: string): string {
  return `\u2068${text}\u2069`;
}

// Captures store "account · count" as plain text. Keep each part in its own
// direction at display time, including for captures saved in another language.
export function formatSnapshotName({
  name,
  source,
  accountName,
}: Pick<Snapshot, 'name' | 'source' | 'accountName'>): string {
  if (source === 'capture' && accountName) {
    const prefix = `${accountName} · `;
    if (name.startsWith(prefix)) {
      return `${isolate(accountName)} · ${isolate(name.slice(prefix.length))}`;
    }
  }
  return isolate(name);
}

export const jobStatuses = {
  running: 'statusRunning',
  paused: 'statusPaused',
  rate_limited: 'statusLimited',
  completed: 'statusCompleted',
  cancelled: 'statusCancelled',
} as const satisfies Record<JobStatus, MessageKey>;

export const snapshotSources = {
  capture: 'sourceCapture',
  'takeout-zip': 'sourceTakeout',
  csv: 'formatCsv',
  json: 'formatJson',
  opml: 'formatOpml',
  manual: 'sourceManual',
  'pre-unsubscribe-backup': 'sourceBackup',
} as const satisfies Record<SnapshotSource, MessageKey>;

export const bellLabels = {
  all: 'bellAll',
  personalized: 'bellPersonalized',
  none: 'bellNone',
} as const satisfies Record<Exclude<BellPreference, 'unknown'>, MessageKey>;
