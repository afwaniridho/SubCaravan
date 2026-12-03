import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RATING_PROMPT_STATE,
  dismissRatingPrompt,
  getRatingPromptState,
  recordSuccessfulOutcome,
  type StorageBackend,
  shouldShowRatingPrompt,
} from '../src/lib/storage';

function createMemoryBackend(): StorageBackend {
  const store = new Map<string, unknown>();
  return {
    async get(keys) {
      const out: Record<string, unknown> = {};
      for (const k of keys) out[k] = store.get(k);
      return out;
    },
    async set(items) {
      for (const [k, v] of Object.entries(items)) store.set(k, v);
    },
    async remove(keys) {
      for (const k of keys) store.delete(k);
    },
  };
}

describe('rating prompt state and thresholds', () => {
  it('starts hidden with default state until a milestone is reached', async () => {
    const backend = createMemoryBackend();
    const initial = await getRatingPromptState(backend);
    expect(initial).toEqual(DEFAULT_RATING_PROMPT_STATE);
    expect(shouldShowRatingPrompt(initial, 0)).toBe(false);
    expect(shouldShowRatingPrompt(initial, 2)).toBe(false);
  });

  it('shows after a transfer run with at least 3 succeeded channels', () => {
    expect(shouldShowRatingPrompt(DEFAULT_RATING_PROMPT_STATE, 3)).toBe(true);
  });

  it('shows after 2 recorded export or backup outcomes', async () => {
    const backend = createMemoryBackend();
    const afterOne = await recordSuccessfulOutcome(1, backend);
    expect(shouldShowRatingPrompt(afterOne)).toBe(false);

    const afterTwo = await recordSuccessfulOutcome(1, backend);
    expect(afterTwo.completedActions).toBe(2);
    expect(shouldShowRatingPrompt(afterTwo)).toBe(true);
  });

  it('stays permanently hidden once dismissed or rated', async () => {
    const backend = createMemoryBackend();
    await recordSuccessfulOutcome(3, backend);

    const dismissed = await dismissRatingPrompt(false, backend);
    expect(dismissed.dismissed).toBe(true);
    expect(dismissed.rated).toBe(false);
    expect(shouldShowRatingPrompt(dismissed, 50)).toBe(false);

    const rated = await dismissRatingPrompt(true, backend);
    expect(rated.dismissed).toBe(true);
    expect(rated.rated).toBe(true);
    expect(shouldShowRatingPrompt(rated, 50)).toBe(false);
  });
});
