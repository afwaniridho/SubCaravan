export type SidAuthScheme = 'SAPISIDHASH' | 'SAPISID1PHASH' | 'SAPISID3PHASH';

export interface SidCookies {
  sapisid?: string;
  sapisid1p?: string;
  sapisid3p?: string;
}

export interface ParsedDataSyncId {
  delegatedSessionId?: string;
  userSessionId?: string;
}

/**
 * Splits ytcfg DATASYNC_ID into delegatedSessionId and userSessionId.
 * Primary channels use "userId||"; Brand Accounts use "delegatedId||userId".
 */
export function parseDataSyncId(dataSyncId?: string): ParsedDataSyncId {
  if (!dataSyncId) return {};
  const trimmed = dataSyncId.trim();
  if (!trimmed) return {};

  const parts = trimmed.split('||');
  const first = parts[0]?.trim() || undefined;
  const second = parts[1]?.trim() || undefined;

  if (parts.length >= 2 && second) {
    return {
      delegatedSessionId: first,
      userSessionId: second,
    };
  }

  return {
    delegatedSessionId: undefined,
    userSessionId: first,
  };
}

/**
 * Extracts raw SAPISID, __Secure-1PAPISID, and __Secure-3PAPISID cookie values
 * without URL decoding, matching YouTube web client hash inputs.
 */
export function parseSidCookies(cookieHeader: string): SidCookies {
  const map = new Map<string, string>();
  for (const segment of cookieHeader.split(';')) {
    const eqIdx = segment.indexOf('=');
    if (eqIdx <= 0) continue;
    const name = segment.slice(0, eqIdx).trim();
    const val = segment.slice(eqIdx + 1).trim();
    if (name && val) {
      map.set(name, val);
    }
  }

  const sapisid3p = map.get('__Secure-3PAPISID');
  const sapisid1p = map.get('__Secure-1PAPISID');
  const sapisid = map.get('SAPISID') ?? sapisid3p;

  return {
    sapisid,
    sapisid1p,
    sapisid3p,
  };
}

export async function makeSidAuthorization(
  scheme: SidAuthScheme,
  sid: string,
  origin: string,
  timestamp: number,
  userSessionId?: string,
): Promise<string> {
  const hashInput = userSessionId
    ? `${userSessionId} ${timestamp} ${sid} ${origin}`
    : `${timestamp} ${sid} ${origin}`;
  const encoded = new TextEncoder().encode(hashInput);
  const digest = await crypto.subtle.digest('SHA-1', encoded);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return userSessionId ? `${scheme} ${timestamp}_${hex}_u` : `${scheme} ${timestamp}_${hex}`;
}

export async function buildAuthorizationHeader(params: {
  cookies: SidCookies;
  origin: string;
  userSessionId?: string;
  timestamp?: number;
}): Promise<string | null> {
  const ts = params.timestamp ?? Math.floor(Date.now() / 1000);
  const entries: Array<[SidAuthScheme, string | undefined]> = [
    ['SAPISIDHASH', params.cookies.sapisid],
    ['SAPISID1PHASH', params.cookies.sapisid1p],
    ['SAPISID3PHASH', params.cookies.sapisid3p],
  ];

  const tokens: string[] = [];
  for (const [scheme, sid] of entries) {
    if (!sid) continue;
    tokens.push(await makeSidAuthorization(scheme, sid, params.origin, ts, params.userSessionId));
  }

  return tokens.length > 0 ? tokens.join(' ') : null;
}
