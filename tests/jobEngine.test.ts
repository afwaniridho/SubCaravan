import { afterEach, describe, expect, it, vi } from 'vitest';
import spanish from '../public/_locales/es/messages.json';
import { getActiveJob, getSnapshots, type StorageBackend } from '../src/lib/storage';
import type { ChannelRecord } from '../src/lib/types';

function createMemoryStorage(): StorageBackend {
  const store = new Map<string, unknown>();
  return {
    async get(keys) {
      const out: Record<string, unknown> = {};
      for (const k of keys) {
        if (store.has(k)) out[k] = store.get(k);
      }
      return out;
    },
    async set(items) {
      for (const [k, v] of Object.entries(items)) {
        store.set(k, v);
      }
    },
    async remove(keys) {
      for (const k of keys) {
        store.delete(k);
      }
    },
  };
}

const CHANNELS: ChannelRecord[] = [
  { channelId: 'UC1111111111111111111111', title: 'Channel One' },
  { channelId: 'UC2222222222222222222222', title: 'Channel Two' },
  { channelId: 'UC3333333333333333333333', title: 'Channel Three' },
];

describe('jobEngine', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    // Import the engine afresh so its cached Intl formatters follow each test's Chrome stub.
    vi.resetModules();
  });

  it('localizes worker-created backups, progress and completion notifications', async () => {
    const storage = createMemoryStorage();
    const onNotify = vi.fn();
    vi.stubGlobal('chrome', {
      i18n: {
        getMessage(key: keyof typeof spanish, args: string[] = []) {
          const entry = spanish[key];
          if (!('placeholders' in entry)) return entry.message;
          const placeholders: Record<string, { content: string }> = entry.placeholders;
          return entry.message.replace(
            /\$(\w+)\$/g,
            (_, name: string) =>
              args[Number(placeholders[name.toLowerCase()]!.content.slice(1)) - 1] ?? '',
          );
        },
      },
    });
    const { startJob, processNextJobItem } = await import('../src/lib/jobEngine');
    const job = await startJob(
      {
        action: 'unsubscribe',
        channels: CHANNELS.slice(0, 1),
        bellSync: 'keep-default',
        pacing: {
          preset: 'safe',
          minDelayMs: 500,
          maxDelayMs: 500,
          batchPauseEvery: 0,
          batchPauseMs: 0,
        },
      },
      { storage },
    );
    expect(job.lastMessage).toBe('En cola · 1 canal');
    expect((await getSnapshots(storage))[0]?.name).toBe('Copia previa a la cancelación (1)');
    await processNextJobItem({ storage, executeItem: async () => ({ ok: true }), onNotify });
    expect(onNotify).toHaveBeenCalledWith(
      spanish.completeTitle.message,
      'Correctas (1) · Omitidas (0) · Fallidas (0)',
    );
  });

  it('updates items by exact index so an earlier failure is never overwritten by a later success', async () => {
    const { startJob, processNextJobItem, getJobCounts, retryFailedItems } = await import(
      '../src/lib/jobEngine'
    );
    const storage = createMemoryStorage();
    await startJob(
      {
        action: 'subscribe',
        channels: CHANNELS,
        bellSync: 'keep-default',
        pacing: {
          preset: 'safe',
          minDelayMs: 500,
          maxDelayMs: 500,
          batchPauseEvery: 0,
          batchPauseMs: 0,
        },
      },
      { storage },
    );

    const executeItem = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, errorCode: 'NOT_FOUND', errorMessage: 'Missing channel' })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: true, skipped: true });

    await processNextJobItem({ storage, executeItem });
    await processNextJobItem({ storage, executeItem });
    const finalOutcome = await processNextJobItem({ storage, executeItem });

    expect(finalOutcome.shouldContinue).toBe(false);
    expect(finalOutcome.job?.status).toBe('completed');
    expect(finalOutcome.job?.items[0]?.status).toBe('failed');
    expect(finalOutcome.job?.items[1]?.status).toBe('success');
    expect(finalOutcome.job?.items[2]?.status).toBe('skipped');

    const counts = getJobCounts(finalOutcome.job!);
    expect(counts).toMatchObject({ total: 3, succeeded: 1, skipped: 1, failed: 1, pending: 0 });

    const retried = await retryFailedItems(finalOutcome.job!.id, { storage });
    expect(retried?.items[0]?.status).toBe('pending');
    expect(retried?.items[1]?.status).toBe('success');
    expect(retried?.items[2]?.status).toBe('skipped');
  });

  it('auto-pauses on DAILY_CAP, schedules cooldown alarm, and preserves remaining items', async () => {
    const { startJob, processNextJobItem, ALARM_COOLDOWN, ALARM_WATCHDOG } = await import(
      '../src/lib/jobEngine'
    );
    const storage = createMemoryStorage();
    const onScheduleAlarm = vi.fn();
    const onClearAlarm = vi.fn();
    const onNotify = vi.fn();

    await startJob(
      {
        action: 'subscribe',
        channels: CHANNELS,
        bellSync: 'keep-default',
        pacing: {
          preset: 'safe',
          minDelayMs: 500,
          maxDelayMs: 500,
          batchPauseEvery: 0,
          batchPauseMs: 0,
        },
      },
      { storage, onScheduleAlarm },
    );

    const executeItem = vi
      .fn()
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: false, errorCode: 'DAILY_CAP', errorMessage: 'Limit reached' });

    await processNextJobItem({ storage, executeItem });
    const paused = await processNextJobItem({
      storage,
      executeItem,
      onScheduleAlarm,
      onClearAlarm,
      onNotify,
      now: () => 1000000,
    });

    expect(paused.shouldContinue).toBe(false);
    expect(paused.job?.status).toBe('rate_limited');
    expect(paused.job?.resumeAfter).toBe(1000000 + 24 * 60 * 60 * 1000);
    expect(paused.job?.items[0]?.status).toBe('success');
    expect(paused.job?.items[1]?.status).toBe('rate_limited');
    expect(paused.job?.items[2]?.status).toBe('pending');
    expect(onClearAlarm).toHaveBeenCalledWith(ALARM_WATCHDOG);
    expect(onScheduleAlarm).toHaveBeenCalledWith(ALARM_COOLDOWN, { delayInMinutes: 1440 });
    expect(onNotify).toHaveBeenCalledTimes(1);
  });

  it('automatically saves a pre-unsubscribe backup snapshot before unsubscribing', async () => {
    const { startJob } = await import('../src/lib/jobEngine');
    const storage = createMemoryStorage();
    const job = await startJob(
      {
        action: 'unsubscribe',
        channels: CHANNELS,
        bellSync: 'keep-default',
        pacing: {
          preset: 'safe',
          minDelayMs: 500,
          maxDelayMs: 500,
          batchPauseEvery: 0,
          batchPauseMs: 0,
        },
        targetAccountTitle: 'Personal',
      },
      { storage },
    );

    const snapshots = await getSnapshots(storage);
    expect(snapshots).toHaveLength(1);
    expect(snapshots[0]?.source).toBe('pre-unsubscribe-backup');
    expect(snapshots[0]?.channels).toHaveLength(3);
    expect(job.backupSnapshotId).toBe(snapshots[0]?.id);

    const active = await getActiveJob(storage);
    expect(active?.id).toBe(job.id);
  });
});
