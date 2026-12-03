import type { ExtensionMessage, ExtensionResponse } from './types';

export async function sendCommand<T = unknown>(
  message: ExtensionMessage,
): Promise<ExtensionResponse<T>> {
  try {
    const res = (await chrome.runtime.sendMessage(message)) as ExtensionResponse<T> | undefined;
    if (!res) {
      return { ok: false, error: 'Background service did not respond.' };
    }
    return res;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach extension worker.',
    };
  }
}

export function formatRelativeDate(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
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
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}
