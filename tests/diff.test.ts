import { describe, expect, it } from 'vitest';
import { computeChannelDiff, dedupeChannels } from '../src/lib/diff';
import type { ChannelRecord } from '../src/lib/types';

describe('diff & dedupe', () => {
  it('computes non-destructive diff matching by channelId and case-insensitive handle', () => {
    const source: ChannelRecord[] = [
      { channelId: 'UC1111111111111111111111', handle: '@Alpha', title: 'Alpha' },
      { channelId: '@beta', handle: '@Beta', title: 'Beta' },
      { channelId: 'UC3333333333333333333333', handle: '@gamma', title: 'Gamma' },
    ];
    const target: ChannelRecord[] = [
      { channelId: 'UC1111111111111111111111', handle: '@alpha', title: 'Alpha Official' },
      { channelId: 'UC2222222222222222222222', handle: '@beta', title: 'Beta Channel' },
      { channelId: 'UC4444444444444444444444', handle: '@delta', title: 'Delta' },
    ];

    const sourceSnapshot = JSON.stringify(source);
    const diff = computeChannelDiff(source, target);

    expect(diff.toAdd.map((c) => c.channelId)).toEqual(['UC3333333333333333333333']);
    expect(diff.alreadySubscribed).toHaveLength(2);
    expect(diff.onlyInTarget.map((c) => c.channelId)).toEqual(['UC4444444444444444444444']);
    expect(JSON.stringify(source)).toBe(sourceSnapshot);
  });

  it('dedupes handle-only and UC-ID entries sharing the same handle', () => {
    const merged = dedupeChannels([
      { channelId: '@mkbhd', handle: '@MKBHD', title: '@mkbhd' },
      {
        channelId: 'UCBJycsmduvYEL83R_U4JriQ',
        handle: '@mkbhd',
        title: 'Marques Brownlee',
        bell: 'all',
      },
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0]?.channelId).toBe('UCBJycsmduvYEL83R_U4JriQ');
    expect(merged[0]?.title).toBe('Marques Brownlee');
    expect(merged[0]?.bell).toBe('all');
  });
});
