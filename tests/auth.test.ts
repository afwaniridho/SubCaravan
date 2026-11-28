import { describe, expect, it } from 'vitest';
import {
  buildAuthorizationHeader,
  makeSidAuthorization,
  parseDataSyncId,
  parseSidCookies,
} from '../src/lib/youtube/auth';

describe('youtube auth helpers', () => {
  it('parses DATASYNC_ID for primary channels and Brand Accounts', () => {
    expect(parseDataSyncId('114422334455||')).toEqual({
      delegatedSessionId: undefined,
      userSessionId: '114422334455',
    });

    expect(parseDataSyncId('109988776655||114422334455')).toEqual({
      delegatedSessionId: '109988776655',
      userSessionId: '114422334455',
    });

    expect(parseDataSyncId('')).toEqual({});
  });

  it('preserves raw cookie characters and falls back SAPISID to __Secure-3PAPISID', () => {
    const cookieStr =
      'PREF=f6=400; __Secure-1PAPISID=abc+def/ghi=1; __Secure-3PAPISID=xyz/123+456=2';
    expect(parseSidCookies(cookieStr)).toEqual({
      sapisid: 'xyz/123+456=2',
      sapisid1p: 'abc+def/ghi=1',
      sapisid3p: 'xyz/123+456=2',
    });
  });

  it('generates SAPISIDHASH with _u suffix when userSessionId is present and omits it when absent', async () => {
    const withUser = await makeSidAuthorization(
      'SAPISIDHASH',
      'test_sid',
      'https://www.youtube.com',
      1700000000,
      'user_99',
    );
    expect(withUser).toMatch(/^SAPISIDHASH 1700000000_[0-9a-f]{40}_u$/);

    const withoutUser = await makeSidAuthorization(
      'SAPISIDHASH',
      'test_sid',
      'https://www.youtube.com',
      1700000000,
    );
    expect(withoutUser).toMatch(/^SAPISIDHASH 1700000000_[0-9a-f]{40}$/);
    expect(withoutUser).not.toBe(withUser.replace('_u', ''));

    const header = await buildAuthorizationHeader({
      cookies: {
        sapisid: 'sid_main',
        sapisid1p: 'sid_1p',
        sapisid3p: 'sid_3p',
      },
      origin: 'https://www.youtube.com',
      userSessionId: 'user_99',
      timestamp: 1700000000,
    });
    expect(header).toContain('SAPISIDHASH 1700000000_');
    expect(header).toContain('SAPISID1PHASH 1700000000_');
    expect(header).toContain('SAPISID3PHASH 1700000000_');
  });
});
