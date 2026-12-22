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
    const { DEFAULT_SETTINGS, STORAGE_KEYS } = await import('../src/lib/storage');
    await storage.set({ [STORAGE_KEYS.settings]: { ...DEFAULT_SETTINGS, language: 'es' } });
    vi.stubGlobal('chrome', {
      runtime: { getURL: (path: string) => path },
      storage: { local: storage, onChanged: { addListener: vi.fn() } },
      i18n: { getMessage: () => 'en' },
    });
    vi.stubGlobal('fetch', async () => Response.json(spanish));
    const { startSettingsSync } = await import('../src/lib/settingsSync');
    const { ready } = startSettingsSync();
    await ready();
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

  it('retranslates active progress without rewriting stored reports or older messages', async () => {
    const { startJob, processNextJobItem, getJobMessage, pauseJob, resumeJob } = await import(
      '../src/lib/jobEngine'
    );
    const { setLanguage, isolate, t } = await import('../src/lib/i18n');
    const { PACING_PRESETS } = await import('../src/lib/storage');
    const storage = createMemoryStorage();
    const queued = await startJob(
      {
        action: 'subscribe',
        channels: CHANNELS,
        pacing: PACING_PRESETS.safe,
        bellSync: 'keep-default',
      },
      { storage },
    );
    await processNextJobItem({ storage, executeItem: async () => ({ ok: true }) });
    const success = await getActiveJob(storage);
    await processNextJobItem({
      storage,
      executeItem: async () => ({
        ok: false,
        errorCode: 'NOT_FOUND',
        errorDetail: { errorKey: 'errInvalidHandle', errorArg: '@missing' },
      }),
    });
    const failed = await getActiveJob(storage);
    const paused = await pauseJob({ storage });
    const resumed = await resumeJob({ storage });

    vi.stubGlobal('chrome', { runtime: { getURL: (path: string) => path } });
    vi.stubGlobal('fetch', async () => Response.json(spanish));
    await setLanguage('es');
    expect(getJobMessage(queued)).toBe('En cola · 3 canales');
    expect(getJobMessage(success!)).toBe(t('subscribedTo', isolate('Channel One')));
    expect(getJobMessage(failed!)).toBe(
      t('channelFailed', isolate('Channel Two'), t('errInvalidHandle', isolate('@missing'))),
    );
    expect(failed?.items[1]?.errorMessage).toContain('@missing');
    expect(getJobMessage(paused!)).toBe(spanish.pausedByUser.message);
    expect(getJobMessage(resumed!)).toBe(spanish.resuming.message);
    expect(getJobMessage({ ...queued, progress: undefined })).toBe('Queued · 3 channels');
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
