import { dedupeChannels, isCanonicalChannelId, normalizeHandle } from '../diff';
import type { BridgeResponse, ChannelRecord, JobAction } from '../types';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextAnimationFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * Collects all subscribed channels from /feed/channels by auto-scrolling until
 * rendered count and document height stabilize. Uses structural DOM attributes only.
 */
export async function collectChannelsViaDom(): Promise<BridgeResponse<ChannelRecord[]>> {
  try {
    if (!window.location.pathname.startsWith('/feed/channels')) {
      return {
        ok: false,
        code: 'SCHEMA_CHANGED',
        error: 'Navigate to youtube.com/feed/channels to use DOM collection fallback.',
      };
    }

    let stableChecks = 0;
    let lastCount = -1;
    let lastHeight = -1;

    for (let step = 0; step < 60; step++) {
      const renderers = document.querySelectorAll('ytd-channel-renderer');
      const count = renderers.length;
      const height = document.documentElement.scrollHeight;

      if (count === lastCount && height === lastHeight) {
        stableChecks++;
        if (stableChecks >= 3) break;
      } else {
        stableChecks = 0;
        lastCount = count;
        lastHeight = height;
      }

      window.scrollTo({ top: height, behavior: 'auto' });
      await sleep(550);
    }

    const collected: ChannelRecord[] = [];
    const items = Array.from(document.querySelectorAll('ytd-channel-renderer'));
    const BATCH = 40;

    for (let i = 0; i < items.length; i += BATCH) {
      await nextAnimationFrame();
      const slice = items.slice(i, i + BATCH);
      for (const el of slice) {
        const anchor = el.querySelector<HTMLAnchorElement>(
          'a#main-link[href], a[href*="/@"], a[href*="/channel/"]',
        );
        const href = anchor?.getAttribute('href') ?? '';
        const titleEl = el.querySelector<HTMLElement>(
          '#channel-title yt-formatted-string, #channel-title, #text.ytd-channel-name',
        );
        const imgEl = el.querySelector<HTMLImageElement>('img#img, yt-img-shadow img');

        let channelId = '';
        let handle: string | undefined;

        const ucMatch = href.match(/\/channel\/(UC[a-zA-Z0-9_-]{22})/i);
        if (ucMatch?.[1]) {
          channelId = ucMatch[1];
        } else if (href.startsWith('/@')) {
          handle = normalizeHandle(href.split('/')[1]);
          channelId = handle ?? '';
        }

        const handleSpan = el.querySelector<HTMLElement>('#subscribers');
        const subHandle = handleSpan?.textContent?.trim();
        if (!handle && subHandle?.startsWith('@')) {
          handle = normalizeHandle(subHandle);
        }

        if (!channelId) continue;

        const title = titleEl?.textContent?.trim() || handle || channelId;
        const avatarUrl = imgEl?.src || undefined;

        collected.push({
          channelId,
          handle,
          title,
          avatarUrl,
        });
      }
    }

    const deduped = dedupeChannels(collected);
    if (deduped.length === 0) {
      return {
        ok: false,
        code: 'SCHEMA_CHANGED',
        error: 'No channel items detected on the subscriptions page.',
      };
    }

    return { ok: true, data: deduped, usedFallback: true };
  } catch (err) {
    return {
      ok: false,
      code: 'UNKNOWN',
      error: err instanceof Error ? err.message : 'DOM fallback collection failed.',
    };
  }
}

/**
 * Executes subscribe/unsubscribe on the currently loaded channel page using
 * structural Polymer/Web Component selectors (language-independent).
 */
export async function executeOnCurrentChannelDom(
  action: JobAction,
  expectedChannel: ChannelRecord,
): Promise<BridgeResponse<{ skipped?: boolean }>> {
  const path = window.location.pathname;
  const matchesTarget =
    (isCanonicalChannelId(expectedChannel.channelId) && path.includes(expectedChannel.channelId)) ||
    (expectedChannel.handle && path.toLowerCase().includes(expectedChannel.handle.toLowerCase()));

  if (!matchesTarget) {
    return {
      ok: false,
      code: 'SCHEMA_CHANGED',
      error: 'DOM fallback requires navigating to the target channel URL first.',
    };
  }

  const renderer = document.querySelector('ytd-subscribe-button-renderer');
  const isSubscribed = Boolean(
    renderer?.hasAttribute('subscribed') ||
      document.querySelector('yt-subscribe-button-view-model button[aria-pressed="true"]'),
  );

  if (action === 'subscribe') {
    if (isSubscribed) {
      return { ok: true, data: { skipped: true }, usedFallback: true };
    }
    const btn = document.querySelector<HTMLButtonElement>(
      'ytd-subscribe-button-renderer #subscribe-button-shape button, yt-subscribe-button-view-model button',
    );
    if (!btn) {
      return { ok: false, code: 'SCHEMA_CHANGED', error: 'Subscribe button not found.' };
    }
    btn.click();
    await sleep(450);
    return { ok: true, data: {}, usedFallback: true };
  }

  if (!isSubscribed) {
    return { ok: true, data: { skipped: true }, usedFallback: true };
  }

  const subbedBtn = document.querySelector<HTMLButtonElement>(
    'ytd-subscribe-button-renderer #notification-preference-button button, yt-subscribe-button-view-model button[aria-pressed="true"]',
  );
  if (!subbedBtn) {
    return { ok: false, code: 'SCHEMA_CHANGED', error: 'Subscribed button not found.' };
  }
  subbedBtn.click();
  await sleep(300);

  const menuItems = Array.from(
    document.querySelectorAll<HTMLElement>('ytd-menu-service-item-renderer, tp-yt-paper-item'),
  );
  const unsubMenuItem = menuItems[menuItems.length - 1];
  if (!unsubMenuItem) {
    return { ok: false, code: 'SCHEMA_CHANGED', error: 'Unsubscribe menu option not found.' };
  }
  unsubMenuItem.click();
  await sleep(300);

  const confirmBtn = document.querySelector<HTMLButtonElement>('#confirm-button button');
  if (!confirmBtn) {
    return {
      ok: false,
      code: 'SCHEMA_CHANGED',
      error: 'Unsubscribe confirmation button not found.',
    };
  }
  confirmBtn.click();
  await sleep(450);
  return { ok: true, data: {}, usedFallback: true };
}
