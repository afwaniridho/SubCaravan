import { formatUnit, getLocale, t } from './i18n';
import type { ExtensionMessage, ExtensionResponse } from './types';

export async function sendCommand<T = unknown>(
  message: ExtensionMessage,
): Promise<ExtensionResponse<T>> {
  try {
    const res = (await chrome.runtime.sendMessage(message)) as ExtensionResponse<T> | undefined;
    if (!res) {
      return { ok: false, errorKey: 'errWorker', error: t('errWorker') };
    }
    return res;
  } catch {
    return {
      ok: false,
      errorKey: 'errWorker',
      error: t('errWorker'),
    };
  }
}

export function formatRelativeDate(timestamp: number): string {
  return new Intl.DateTimeFormat(getLocale(), {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export const CHROME_WEB_STORE_URL =
  'https://chromewebstore.google.com/detail/subcaravan/nlckeoeiajekbeioojdnihcmleilejjl';

export const FIREFOX_ADDONS_URL = 'https://addons.mozilla.org/firefox/addon/subcaravan/';

export function getStoreReviewUrl(): string {
  const isFirefox = typeof navigator !== 'undefined' && /Firefox/i.test(navigator.userAgent);
  return isFirefox ? `${FIREFOX_ADDONS_URL}reviews/` : `${CHROME_WEB_STORE_URL}/reviews`;
}

export function formatDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  if (totalSec < 60) return formatUnit(totalSec, 'second');
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const parts: string[] = [];
  if (hours) parts.push(formatUnit(hours, 'hour'));
  if (minutes) parts.push(formatUnit(minutes, 'minute'));
  if (seconds) parts.push(formatUnit(seconds, 'second'));
  return new Intl.ListFormat(getLocale(), { type: 'unit', style: 'short' }).format(parts);
}
