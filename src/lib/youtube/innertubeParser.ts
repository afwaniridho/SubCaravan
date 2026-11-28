import { dedupeChannels, isCanonicalChannelId, normalizeHandle } from '../diff';
import type {
  AccountIdentity,
  AdapterErrorCode,
  BellPreference,
  ChannelRecord,
  NotificationParams,
} from '../types';

type JsonRecord = Record<string, unknown>;

function isRecord(val: unknown): val is JsonRecord {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function extractText(node: unknown): string {
  if (typeof node === 'string') return node.trim();
  if (!isRecord(node)) return '';
  if (typeof node.simpleText === 'string') return node.simpleText.trim();
  if (Array.isArray(node.runs)) {
    return node.runs
      .map((r) => (isRecord(r) && typeof r.text === 'string' ? r.text : ''))
      .join('')
      .trim();
  }
  return '';
}

function normalizeAvatarUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  return trimmed;
}

function pickBestThumbnail(thumbnailObj: unknown): string | undefined {
  if (!isRecord(thumbnailObj) || !Array.isArray(thumbnailObj.thumbnails)) {
    return undefined;
  }
  const list = thumbnailObj.thumbnails.filter(
    (t): t is { url: string; width?: number } => isRecord(t) && typeof t.url === 'string',
  );
  if (list.length === 0) return undefined;
  const sorted = [...list].sort((a, b) => (b.width ?? 0) - (a.width ?? 0));
  return normalizeAvatarUrl(sorted[0]?.url);
}

function walkTree(node: unknown, visit: (obj: JsonRecord) => void): void {
  if (Array.isArray(node)) {
    for (const item of node) {
      walkTree(item, visit);
    }
    return;
  }
  if (!isRecord(node)) return;
  visit(node);
  for (const val of Object.values(node)) {
    if (typeof val === 'object' && val !== null) {
      walkTree(val, visit);
    }
  }
}

function parseNotificationPreference(subscribeButton: unknown): {
  bell: BellPreference;
  notificationParams?: NotificationParams;
} {
  let bell: BellPreference = 'unknown';
  const params: NotificationParams = {};

  if (!isRecord(subscribeButton)) {
    return { bell };
  }

  walkTree(subscribeButton, (obj) => {
    if (isRecord(obj.icon) && typeof obj.icon.iconType === 'string') {
      const iconType = obj.icon.iconType;
      if (iconType === 'NOTIFICATIONS_ACTIVE') bell = 'all';
      else if (iconType === 'NOTIFICATIONS_NONE') bell = 'personalized';
      else if (iconType === 'NOTIFICATIONS_OFF') bell = 'none';
      else if (iconType === 'NOTIFICATIONS' && bell === 'unknown') bell = 'personalized';
    }

    if (isRecord(obj.menuServiceItemRenderer)) {
      const item = obj.menuServiceItemRenderer;
      const endpoint = isRecord(item.serviceEndpoint) ? item.serviceEndpoint : undefined;
      const mod =
        endpoint && isRecord(endpoint.modifyChannelNotificationPreferenceEndpoint)
          ? endpoint.modifyChannelNotificationPreferenceEndpoint
          : undefined;
      const paramStr = mod && typeof mod.params === 'string' ? mod.params : undefined;
      const iconType =
        isRecord(item.icon) && typeof item.icon.iconType === 'string' ? item.icon.iconType : '';
      const isSelected = Boolean(item.isSelected);

      if (iconType === 'NOTIFICATIONS_ACTIVE') {
        if (paramStr) params.all = paramStr;
        if (isSelected) bell = 'all';
      } else if (iconType === 'NOTIFICATIONS_NONE' || iconType === 'NOTIFICATIONS') {
        if (paramStr) params.personalized = paramStr;
        if (isSelected) bell = 'personalized';
      } else if (iconType === 'NOTIFICATIONS_OFF') {
        if (paramStr) params.none = paramStr;
        if (isSelected) bell = 'none';
      }
    }
  });

  const hasParams = Boolean(params.all || params.personalized || params.none);
  return {
    bell,
    notificationParams: hasParams ? params : undefined,
  };
}

function parseChannelRenderer(renderer: JsonRecord): ChannelRecord | null {
  const channelId = typeof renderer.channelId === 'string' ? renderer.channelId.trim() : '';
  if (!isCanonicalChannelId(channelId)) return null;

  const title = extractText(renderer.title) || channelId;

  let handle: string | undefined;
  const nav = isRecord(renderer.navigationEndpoint) ? renderer.navigationEndpoint : undefined;
  const browseEp = nav && isRecord(nav.browseEndpoint) ? nav.browseEndpoint : undefined;
  if (browseEp && typeof browseEp.canonicalBaseUrl === 'string') {
    const base = browseEp.canonicalBaseUrl.trim();
    if (base.startsWith('/@')) {
      handle = normalizeHandle(base);
    }
  }

  if (!handle) {
    const subText = extractText(renderer.subscriberCountText);
    if (subText.startsWith('@')) {
      handle = normalizeHandle(subText.split(/\s+/)[0]);
    }
  }

  const avatarUrl = pickBestThumbnail(renderer.thumbnail);
  const videoCount = extractText(renderer.videoCountText);
  const subCount = extractText(renderer.subscriberCountText);
  const subscriberText =
    subCount && !subCount.startsWith('@')
      ? subCount
      : videoCount && !videoCount.startsWith('@')
        ? videoCount
        : undefined;

  const { bell, notificationParams } = parseNotificationPreference(renderer.subscribeButton);

  return {
    channelId,
    handle,
    title,
    avatarUrl,
    subscriberText,
    bell,
    notificationParams,
  };
}

export interface BrowseChannelsPage {
  channels: ChannelRecord[];
  continuationToken?: string;
}

/**
 * Parses an InnerTube FEchannels browse or continuation payload into normalized ChannelRecords.
 */
export function extractChannelsFromBrowseResponse(data: unknown): BrowseChannelsPage {
  const rawChannels: ChannelRecord[] = [];
  let continuationToken: string | undefined;

  walkTree(data, (obj) => {
    if (isRecord(obj.channelRenderer)) {
      const ch = parseChannelRenderer(obj.channelRenderer);
      if (ch) rawChannels.push(ch);
    }

    if (!continuationToken && isRecord(obj.continuationItemRenderer)) {
      const ep = isRecord(obj.continuationItemRenderer.continuationEndpoint)
        ? obj.continuationItemRenderer.continuationEndpoint
        : undefined;
      const cmd = ep && isRecord(ep.continuationCommand) ? ep.continuationCommand : undefined;
      if (cmd && typeof cmd.token === 'string' && cmd.token.length > 0) {
        continuationToken = cmd.token;
      }
    }

    if (!continuationToken && isRecord(obj.nextContinuationData)) {
      if (typeof obj.nextContinuationData.continuation === 'string') {
        continuationToken = obj.nextContinuationData.continuation;
      }
    }
  });

  return {
    channels: dedupeChannels(rawChannels),
    continuationToken,
  };
}

export function extractResolvedChannelId(data: unknown): string | undefined {
  let found: string | undefined;
  walkTree(data, (obj) => {
    if (found) return;
    if (isRecord(obj.browseEndpoint) && typeof obj.browseEndpoint.browseId === 'string') {
      const id = obj.browseEndpoint.browseId.trim();
      if (isCanonicalChannelId(id)) {
        found = id;
      }
    }
  });
  return found;
}

export function extractNotificationParamsFromChannelPage(
  data: unknown,
): NotificationParams | undefined {
  let result: NotificationParams | undefined;
  walkTree(data, (obj) => {
    if (result) return;
    if (isRecord(obj.subscribeButtonRenderer)) {
      const parsed = parseNotificationPreference(obj.subscribeButtonRenderer);
      if (parsed.notificationParams) {
        result = parsed.notificationParams;
      }
    }
  });
  return result;
}

export interface YtCfgMeta {
  sessionIndex: string;
  delegatedSessionId?: string;
}

export function extractAccountFromMenuResponse(
  data: unknown,
  meta: YtCfgMeta,
): AccountIdentity | null {
  let header: JsonRecord | undefined;
  walkTree(data, (obj) => {
    if (header) return;
    if (isRecord(obj.activeAccountHeaderRenderer)) {
      header = obj.activeAccountHeaderRenderer;
    } else if (isRecord(obj.googleAccountHeaderRenderer)) {
      header = obj.googleAccountHeaderRenderer;
    }
  });

  if (!header) return null;

  const title = extractText(header.accountName) || 'YouTube Account';
  const handleText = extractText(header.channelHandle);
  const handle = handleText.startsWith('@') ? normalizeHandle(handleText) : undefined;
  const avatarUrl = pickBestThumbnail(header.accountPhoto);

  let channelId: string | undefined;
  walkTree(data, (obj) => {
    if (
      !channelId &&
      isRecord(obj.browseEndpoint) &&
      typeof obj.browseEndpoint.browseId === 'string'
    ) {
      if (isCanonicalChannelId(obj.browseEndpoint.browseId)) {
        channelId = obj.browseEndpoint.browseId;
      }
    }
  });

  return {
    channelId,
    title,
    handle,
    avatarUrl,
    isBrandAccount: Boolean(meta.delegatedSessionId),
    delegatedSessionId: meta.delegatedSessionId,
    sessionIndex: meta.sessionIndex,
  };
}

export function classifyInnerTubeError(
  status: number,
  bodyText: string,
): { code: AdapterErrorCode; message: string } {
  const lower = bodyText.toLowerCase();

  if (status === 401 || lower.includes('unauthenticated') || lower.includes('login_required')) {
    return {
      code: 'AUTH',
      message:
        'YouTube session expired or signed out. Refresh YouTube and verify your active account.',
    };
  }

  if (
    status === 429 ||
    lower.includes('too many subscriptions') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit')
  ) {
    return {
      code: 'DAILY_CAP',
      message:
        'YouTube temporarily paused new subscriptions (daily rate limit reached). Remaining items are saved so you can resume later.',
    };
  }

  if (lower.includes('maximum number of subscriptions') || lower.includes('subscription limit')) {
    return {
      code: 'TOTAL_CAP',
      message: 'This YouTube account has reached its maximum total subscription limit.',
    };
  }

  if (status === 404 || lower.includes('not found') || lower.includes('does not exist')) {
    return {
      code: 'NOT_FOUND',
      message: 'Channel not found or terminated on YouTube.',
    };
  }

  if (status >= 500) {
    return {
      code: 'NETWORK',
      message: `YouTube returned temporary server error (${status}).`,
    };
  }

  if (status === 400 || status === 403) {
    return {
      code: 'SCHEMA_CHANGED',
      message: `YouTube rejected request (${status}).`,
    };
  }

  return {
    code: 'UNKNOWN',
    message: `Unexpected YouTube response (${status}).`,
  };
}
