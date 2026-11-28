import type { ChannelRecord } from './types';

export function normalizeHandle(handle?: string): string | undefined {
  if (!handle) return undefined;
  const trimmed = handle.trim().replace(/^\/+/, '').toLowerCase();
  if (!trimmed) return undefined;
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export function isCanonicalChannelId(value: string): boolean {
  return /^UC[a-zA-Z0-9_-]{22}$/.test(value.trim());
}

export function channelKey(channel: Pick<ChannelRecord, 'channelId' | 'handle'>): string {
  const id = channel.channelId.trim();
  if (isCanonicalChannelId(id)) {
    return `id:${id}`;
  }
  const h = normalizeHandle(channel.handle || (id.startsWith('@') ? id : undefined));
  if (h) {
    return `handle:${h}`;
  }
  return `raw:${id.toLowerCase()}`;
}

function mergeChannelMetadata(existing: ChannelRecord, incoming: ChannelRecord): ChannelRecord {
  const canonicalId = isCanonicalChannelId(incoming.channelId)
    ? incoming.channelId
    : existing.channelId;
  const handle = normalizeHandle(incoming.handle) ?? normalizeHandle(existing.handle);
  const title =
    incoming.title && incoming.title !== incoming.channelId ? incoming.title : existing.title;

  return {
    channelId: canonicalId,
    handle,
    title: title || handle || canonicalId,
    avatarUrl: incoming.avatarUrl || existing.avatarUrl,
    subscriberText: incoming.subscriberText || existing.subscriberText,
    bell: incoming.bell && incoming.bell !== 'unknown' ? incoming.bell : existing.bell,
    notificationParams: incoming.notificationParams ?? existing.notificationParams,
  };
}

export function dedupeChannels(channels: ChannelRecord[]): ChannelRecord[] {
  const byKey = new Map<string, ChannelRecord>();
  const handleToKey = new Map<string, string>();

  for (const raw of channels) {
    const cleaned: ChannelRecord = {
      ...raw,
      channelId: raw.channelId.trim(),
      handle: normalizeHandle(raw.handle),
      title: (raw.title || raw.handle || raw.channelId).trim(),
    };
    const key = channelKey(cleaned);
    const h = cleaned.handle;

    let matchKey = byKey.has(key) ? key : undefined;
    if (!matchKey && h && handleToKey.has(h)) {
      matchKey = handleToKey.get(h);
    }

    if (matchKey) {
      const prev = byKey.get(matchKey)!;
      const merged = mergeChannelMetadata(prev, cleaned);
      const nextKey = channelKey(merged);
      if (nextKey !== matchKey) {
        byKey.delete(matchKey);
      }
      byKey.set(nextKey, merged);
      if (merged.handle) {
        handleToKey.set(merged.handle, nextKey);
      }
    } else {
      byKey.set(key, cleaned);
      if (h) {
        handleToKey.set(h, key);
      }
    }
  }

  return Array.from(byKey.values());
}

export interface DiffResult {
  toAdd: ChannelRecord[];
  alreadySubscribed: ChannelRecord[];
  onlyInTarget: ChannelRecord[];
  matchedTargetMap: Map<string, ChannelRecord>;
}

/**
 * Computes a non-destructive diff between source and target channel lists.
 * Matches by canonical UC channel ID first, then falls back to normalized @handle.
 */
export function computeChannelDiff(
  sourceInput: ChannelRecord[],
  targetInput: ChannelRecord[],
): DiffResult {
  const source = dedupeChannels(sourceInput);
  const target = dedupeChannels(targetInput);

  const targetById = new Map<string, ChannelRecord>();
  const targetByHandle = new Map<string, ChannelRecord>();

  for (const ch of target) {
    if (isCanonicalChannelId(ch.channelId)) {
      targetById.set(ch.channelId, ch);
    }
    const h = normalizeHandle(ch.handle);
    if (h) {
      targetByHandle.set(h, ch);
    }
  }

  const toAdd: ChannelRecord[] = [];
  const alreadySubscribed: ChannelRecord[] = [];
  const matchedTargetMap = new Map<string, ChannelRecord>();
  const matchedTargetKeys = new Set<string>();

  for (const src of source) {
    const idMatch = isCanonicalChannelId(src.channelId) ? targetById.get(src.channelId) : undefined;
    const h = normalizeHandle(
      src.handle || (src.channelId.startsWith('@') ? src.channelId : undefined),
    );
    const handleMatch = !idMatch && h ? targetByHandle.get(h) : undefined;
    const match = idMatch ?? handleMatch;

    if (match) {
      const enriched = mergeChannelMetadata(src, match);
      alreadySubscribed.push(enriched);
      matchedTargetMap.set(channelKey(src), match);
      matchedTargetKeys.add(channelKey(match));
    } else {
      toAdd.push(src);
    }
  }

  const onlyInTarget = target.filter((ch) => !matchedTargetKeys.has(channelKey(ch)));

  return {
    toAdd,
    alreadySubscribed,
    onlyInTarget,
    matchedTargetMap,
  };
}
