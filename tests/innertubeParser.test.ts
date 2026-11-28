import { describe, expect, it } from 'vitest';
import {
  classifyInnerTubeError,
  extractAccountFromMenuResponse,
  extractChannelsFromBrowseResponse,
} from '../src/lib/youtube/innertubeParser';

describe('innertubeParser', () => {
  it('extracts channels, handles, bell state, and continuation tokens from FEchannels response', () => {
    const mockBrowse = {
      contents: {
        twoColumnBrowseResultsRenderer: {
          tabs: [
            {
              tabRenderer: {
                content: {
                  sectionListRenderer: {
                    contents: [
                      {
                        itemSectionRenderer: {
                          contents: [
                            {
                              channelRenderer: {
                                channelId: 'UCBJycsmduvYEL83R_U4JriQ',
                                title: { simpleText: 'Marques Brownlee' },
                                navigationEndpoint: {
                                  browseEndpoint: {
                                    canonicalBaseUrl: '/@mkbhd',
                                  },
                                },
                                thumbnail: {
                                  thumbnails: [
                                    { url: '//yt3.googleusercontent.com/small.jpg', width: 88 },
                                    { url: '//yt3.googleusercontent.com/large.jpg', width: 176 },
                                  ],
                                },
                                subscribeButton: {
                                  subscribeButtonRenderer: {
                                    notificationPreferenceButton: {
                                      subscriptionNotificationToggleButtonRenderer: {
                                        states: [
                                          {
                                            stateId: 2,
                                            state: {
                                              icon: { iconType: 'NOTIFICATIONS_ACTIVE' },
                                            },
                                          },
                                        ],
                                      },
                                    },
                                  },
                                },
                              },
                            },
                            {
                              continuationItemRenderer: {
                                continuationEndpoint: {
                                  continuationCommand: {
                                    token: 'NEXT_PAGE_TOKEN_123',
                                  },
                                },
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              },
            },
          ],
        },
      },
    };

    const parsed = extractChannelsFromBrowseResponse(mockBrowse);
    expect(parsed.continuationToken).toBe('NEXT_PAGE_TOKEN_123');
    expect(parsed.channels).toHaveLength(1);
    expect(parsed.channels[0]).toMatchObject({
      channelId: 'UCBJycsmduvYEL83R_U4JriQ',
      handle: '@mkbhd',
      title: 'Marques Brownlee',
      avatarUrl: 'https://yt3.googleusercontent.com/large.jpg',
      bell: 'all',
    });
  });

  it('detects Brand Account flag from ytcfg delegatedSessionId', () => {
    const mockMenu = {
      actions: [
        {
          openPopupAction: {
            popup: {
              multiPageMenuRenderer: {
                header: {
                  activeAccountHeaderRenderer: {
                    accountName: { simpleText: 'Studio Brand' },
                    channelHandle: { simpleText: '@studiobrand' },
                    accountPhoto: {
                      thumbnails: [{ url: 'https://yt3.ggpht.com/avatar.jpg', width: 88 }],
                    },
                  },
                },
              },
            },
          },
        },
      ],
    };

    const identity = extractAccountFromMenuResponse(mockMenu, {
      sessionIndex: '1',
      delegatedSessionId: '104829104821',
    });

    expect(identity).toMatchObject({
      title: 'Studio Brand',
      handle: '@studiobrand',
      isBrandAccount: true,
      sessionIndex: '1',
      delegatedSessionId: '104829104821',
    });
  });

  it('classifies 429 daily limits, total cap, auth, and not-found errors distinctly', () => {
    expect(classifyInnerTubeError(429, 'RESOURCE_EXHAUSTED').code).toBe('DAILY_CAP');
    expect(classifyInnerTubeError(400, 'Too many subscriptions for this user').code).toBe(
      'DAILY_CAP',
    );
    expect(classifyInnerTubeError(400, 'Maximum number of subscriptions reached').code).toBe(
      'TOTAL_CAP',
    );
    expect(classifyInnerTubeError(401, 'UNAUTHENTICATED').code).toBe('AUTH');
    expect(classifyInnerTubeError(404, 'Channel does not exist').code).toBe('NOT_FOUND');
  });
});
