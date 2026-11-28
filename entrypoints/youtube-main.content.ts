import { isCanonicalChannelId, normalizeHandle } from '../src/lib/diff';
import type {
  AccountIdentity,
  BellSyncMode,
  BridgeRequest,
  BridgeResponse,
  ChannelRecord,
} from '../src/lib/types';
import {
  buildAuthorizationHeader,
  parseDataSyncId,
  parseSidCookies,
} from '../src/lib/youtube/auth';
import {
  classifyInnerTubeError,
  extractAccountFromMenuResponse,
  extractChannelsFromBrowseResponse,
  extractNotificationParamsFromChannelPage,
  extractResolvedChannelId,
} from '../src/lib/youtube/innertubeParser';

const REQ_EVENT = 'SUBCARAVAN_MAIN_REQ';
const RES_EVENT = 'SUBCARAVAN_MAIN_RES';
const YOUTUBE_ORIGIN = 'https://www.youtube.com';

interface YtCfg {
  get?(key: string): unknown;
}

declare global {
  interface Window {
    ytcfg?: YtCfg;
  }
}

interface ParsedYtConfig {
  apiKey: string;
  context: Record<string, unknown>;
  sessionIndex: string;
  delegatedSessionId?: string;
  userSessionId?: string;
  loggedIn: boolean;
}

function getYtConfig(): ParsedYtConfig | null {
  const cfg = window.ytcfg;
  if (!cfg || typeof cfg.get !== 'function') return null;

  const apiKey = cfg.get('INNERTUBE_API_KEY');
  const context = cfg.get('INNERTUBE_CONTEXT');
  if (typeof apiKey !== 'string' || typeof context !== 'object' || context === null) {
    return null;
  }

  const sessionIdxRaw = cfg.get('SESSION_INDEX');
  const delegatedRaw = cfg.get('DELEGATED_SESSION_ID');
  const userSessionRaw = cfg.get('USER_SESSION_ID');
  const datasyncRaw = cfg.get('DATASYNC_ID');
  const loggedInRaw = cfg.get('LOGGED_IN');

  const parsedSync = parseDataSyncId(typeof datasyncRaw === 'string' ? datasyncRaw : undefined);

  const delegatedSessionId =
    typeof delegatedRaw === 'string' && delegatedRaw ? delegatedRaw : parsedSync.delegatedSessionId;
  const userSessionId =
    typeof userSessionRaw === 'string' && userSessionRaw
      ? userSessionRaw
      : parsedSync.userSessionId;

  return {
    apiKey,
    context: context as Record<string, unknown>,
    sessionIndex:
      sessionIdxRaw !== undefined && sessionIdxRaw !== null ? String(sessionIdxRaw) : '0',
    delegatedSessionId,
    userSessionId,
    loggedIn: Boolean(loggedInRaw),
  };
}

async function innertubePost<T = unknown>(
  endpoint: string,
  payload: Record<string, unknown>,
  options?: { omitUserSessionId?: boolean },
): Promise<
  { ok: true; data: T } | { ok: false; status: number; bodyText: string; error?: string }
> {
  const yt = getYtConfig();
  if (!yt) {
    return {
      ok: false,
      status: 0,
      bodyText: '',
      error: 'YouTube configuration (ytcfg) is unavailable on this page.',
    };
  }

  const cookies = parseSidCookies(document.cookie);
  const auth = await buildAuthorizationHeader({
    cookies,
    origin: YOUTUBE_ORIGIN,
    userSessionId: options?.omitUserSessionId ? undefined : yt.userSessionId,
  });

  if (!auth) {
    return {
      ok: false,
      status: 401,
      bodyText: 'UNAUTHENTICATED',
      error: 'Not signed in to YouTube.',
    };
  }

  const headers: Record<string, string> = {
    Authorization: auth,
    'Content-Type': 'application/json',
    'X-Origin': YOUTUBE_ORIGIN,
    'X-Goog-AuthUser': yt.sessionIndex,
  };
  if (yt.delegatedSessionId) {
    headers['X-Goog-PageId'] = yt.delegatedSessionId;
  }
  if (yt.loggedIn) {
    headers['X-Youtube-Bootstrap-Logged-In'] = 'true';
  }

  const res = await fetch(
    `${YOUTUBE_ORIGIN}/youtubei/v1/${endpoint}?key=${encodeURIComponent(yt.apiKey)}`,
    {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        context: yt.context,
        ...payload,
      }),
    },
  );

  if (!res.ok) {
    const bodyText = await res.text().catch(() => '');
    return { ok: false, status: res.status, bodyText };
  }

  const data = (await res.json()) as T;
  return { ok: true, data };
}

function detectAccountFromDomFallback(yt: ParsedYtConfig): AccountIdentity | null {
  const avatarBtn = document.querySelector<HTMLElement>(
    'ytd-topbar-menu-button-renderer button#avatar-btn, button#avatar-btn',
  );
  if (!avatarBtn && !yt.loggedIn) return null;

  const avatarImg = avatarBtn?.querySelector<HTMLImageElement>('img');
  const titleAttr =
    avatarImg?.getAttribute('alt')?.trim() ||
    avatarBtn?.getAttribute('aria-label')?.trim() ||
    'Signed-in YouTube Account';

  return {
    title: titleAttr,
    avatarUrl: avatarImg?.src || undefined,
    isBrandAccount: Boolean(yt.delegatedSessionId),
    delegatedSessionId: yt.delegatedSessionId,
    sessionIndex: yt.sessionIndex,
  };
}

async function detectAccount(): Promise<BridgeResponse<AccountIdentity>> {
  const yt = getYtConfig();
  if (!yt) {
    return {
      ok: false,
      code: 'SCHEMA_CHANGED',
      error: 'Open YouTube and wait for it to finish loading.',
    };
  }

  const menuPayload = {
    deviceTheme: 'DEVICE_THEME_SUPPORTED',
    userInterfaceTheme: 'USER_INTERFACE_THEME_LIGHT',
  };

  let res = await innertubePost('account/account_menu', menuPayload);
  if (res.ok) {
    const identity = extractAccountFromMenuResponse(res.data, {
      sessionIndex: yt.sessionIndex,
      delegatedSessionId: yt.delegatedSessionId,
    });
    if (identity) {
      return { ok: true, data: identity };
    }
  }

  // Retry once without _u session suffix if the active session omits user_session_id validation
  if (yt.loggedIn && yt.userSessionId) {
    res = await innertubePost('account/account_menu', menuPayload, { omitUserSessionId: true });
    if (res.ok) {
      const retryIdentity = extractAccountFromMenuResponse(res.data, {
        sessionIndex: yt.sessionIndex,
        delegatedSessionId: yt.delegatedSessionId,
      });
      if (retryIdentity) {
        return { ok: true, data: retryIdentity };
      }
    }
  }

  if (yt.loggedIn) {
    const domIdentity = detectAccountFromDomFallback(yt);
    if (domIdentity) {
      return { ok: true, data: domIdentity };
    }
  }

  if (!res.ok) {
    const classified = classifyInnerTubeError(res.status, res.bodyText);
    return { ok: false, code: classified.code, error: res.error ?? classified.message };
  }

  return {
    ok: false,
    code: 'AUTH',
    error: 'No signed-in YouTube channel detected. Please sign in on YouTube first.',
  };
}

async function captureAllChannels(): Promise<BridgeResponse<ChannelRecord[]>> {
  const all: ChannelRecord[] = [];
  let continuation: string | undefined;
  const MAX_PAGES = 100;

  for (let page = 0; page < MAX_PAGES; page++) {
    const body = continuation ? { continuation } : { browseId: 'FEchannels' };
    const res = await innertubePost('browse', body);
    if (!res.ok) {
      const classified = classifyInnerTubeError(res.status, res.bodyText);
      return { ok: false, code: classified.code, error: res.error ?? classified.message };
    }

    const parsed = extractChannelsFromBrowseResponse(res.data);
    all.push(...parsed.channels);

    window.postMessage(
      {
        type: 'SUBCARAVAN_CAPTURE_PROGRESS',
        count: all.length,
        page: page + 1,
      },
      YOUTUBE_ORIGIN,
    );

    if (!parsed.continuationToken) {
      break;
    }
    continuation = parsed.continuationToken;
    await new Promise((r) => setTimeout(r, 120));
  }

  return { ok: true, data: all };
}

async function resolveHandle(handle: string): Promise<BridgeResponse<string>> {
  const normalized = normalizeHandle(handle);
  if (!normalized) {
    return { ok: false, code: 'NOT_FOUND', error: `Invalid handle: ${handle}` };
  }

  const res = await innertubePost('navigation/resolve_url', {
    url: `${YOUTUBE_ORIGIN}/${normalized}`,
  });

  if (!res.ok) {
    const classified = classifyInnerTubeError(res.status, res.bodyText);
    return { ok: false, code: classified.code, error: res.error ?? classified.message };
  }

  const channelId = extractResolvedChannelId(res.data);
  if (!channelId) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      error: `Could not resolve channel ID for ${normalized}`,
    };
  }

  return { ok: true, data: channelId };
}

async function applyBellPreference(
  channelId: string,
  targetBell: 'all' | 'personalized' | 'none',
  channel: ChannelRecord,
): Promise<void> {
  let param = channel.notificationParams?.[targetBell];

  if (!param) {
    const browseRes = await innertubePost('browse', { browseId: channelId });
    if (browseRes.ok) {
      const extracted = extractNotificationParamsFromChannelPage(browseRes.data);
      param = extracted?.[targetBell];
    }
  }

  if (param) {
    await innertubePost('notification/modify_channel_preference', { params: param });
  }
}

async function executeSubscription(
  action: 'subscribe' | 'unsubscribe',
  channel: ChannelRecord,
  bellSync: BellSyncMode,
): Promise<BridgeResponse<{ resolvedChannelId?: string }>> {
  let targetId = channel.channelId;

  if (!isCanonicalChannelId(targetId)) {
    const handleToResolve =
      channel.handle ?? (targetId.startsWith('@') ? targetId : `@${targetId}`);
    const resolved = await resolveHandle(handleToResolve);
    if (!resolved.ok) {
      return { ok: false, code: resolved.code, error: resolved.error };
    }
    targetId = resolved.data;
  }

  const endpoint = action === 'subscribe' ? 'subscription/subscribe' : 'subscription/unsubscribe';
  const res = await innertubePost(endpoint, {
    channelIds: [targetId],
  });

  if (!res.ok) {
    const classified = classifyInnerTubeError(res.status, res.bodyText);
    return { ok: false, code: classified.code, error: res.error ?? classified.message };
  }

  if (action === 'subscribe' && bellSync !== 'keep-default') {
    const desired =
      bellSync === 'preserve-source'
        ? channel.bell && channel.bell !== 'unknown'
          ? channel.bell
          : undefined
        : bellSync;

    if (desired) {
      await applyBellPreference(targetId, desired, channel).catch(() => {
        // Bell sync is best-effort and should not fail the subscription action
      });
    }
  }

  return {
    ok: true,
    data: { resolvedChannelId: targetId },
  };
}

export default defineContentScript({
  matches: ['https://www.youtube.com/*'],
  world: 'MAIN',
  runAt: 'document_idle',
  main() {
    window.addEventListener('message', async (event: MessageEvent) => {
      if (event.source !== window) return;
      const msg = event.data as {
        type?: string;
        requestId?: string;
        payload?: BridgeRequest;
      } | null;
      if (!msg || msg.type !== REQ_EVENT || !msg.requestId || !msg.payload) return;

      let response: BridgeResponse;
      try {
        switch (msg.payload.kind) {
          case 'DETECT_ACCOUNT':
            response = await detectAccount();
            break;
          case 'CAPTURE_CHANNELS':
            response = await captureAllChannels();
            break;
          case 'RESOLVE_HANDLE':
            response = await resolveHandle(msg.payload.handle);
            break;
          case 'EXECUTE_SUBSCRIPTION':
            response = await executeSubscription(
              msg.payload.action,
              msg.payload.channel,
              msg.payload.bellSync,
            );
            break;
          default:
            response = { ok: false, code: 'UNKNOWN', error: 'Unknown bridge request.' };
        }
      } catch (err) {
        response = {
          ok: false,
          code: 'NETWORK',
          error: err instanceof Error ? err.message : 'Unexpected YouTube script error.',
        };
      }

      window.postMessage(
        {
          type: RES_EVENT,
          requestId: msg.requestId,
          response,
        },
        YOUTUBE_ORIGIN,
      );
    });
  },
});
