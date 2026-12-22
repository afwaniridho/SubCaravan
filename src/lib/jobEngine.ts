import { channelCount, formatError, formatProgress, formatResults, isolate, t } from './i18n';
import {
  archiveJobToHistory,
  chromeStorageBackend,
  createSnapshotObject,
  getActiveJob,
  getJobHistory,
  getSettings,
  incrementDailyCount,
  type StorageBackend,
  saveSnapshot,
  setActiveJob,
} from './storage';
import type {
  AdapterErrorCode,
  BellSyncMode,
  ChannelRecord,
  ErrorDetail,
  JobItem,
  JobProgress,
  StartJobPayload,
  TransferJob,
} from './types';

export const ALARM_WATCHDOG = 'subcaravan-job-watchdog';
export const ALARM_COOLDOWN = 'subcaravan-cooldown-ready';

export interface ExecuteItemResult {
  ok: boolean;
  skipped?: boolean;
  resolvedChannelId?: string;
  usedFallback?: boolean;
  errorCode?: AdapterErrorCode;
  errorMessage?: string;
  errorDetail?: ErrorDetail;
}

export type AlarmScheduleOptions = { delayInMinutes: number } | { periodInMinutes: number };

export interface JobEngineDeps {
  storage?: StorageBackend;
  executeItem: (params: {
    action: TransferJob['action'];
    channel: ChannelRecord;
    bellSync: BellSyncMode;
    preferDomFallback: boolean;
  }) => Promise<ExecuteItemResult>;
  onBadgeUpdate?: (text: string, color?: string) => Promise<void> | void;
  onNotify?: (title: string, message: string) => Promise<void> | void;
  onScheduleAlarm?: (name: string, options: AlarmScheduleOptions) => Promise<void> | void;
  onClearAlarm?: (name: string) => Promise<void> | void;
  random?: () => number;
  now?: () => number;
}

function formatJobProgress(job: TransferJob, progress: JobProgress): string {
  if (progress === 'queued') return t('queued', channelCount(job.items.length));
  if (typeof progress === 'string') return t(progress);

  const item = job.items[progress.index];
  if (!item) return t('working');
  const title = isolate(item.channel.title);
  if (item.status === 'failed') {
    const error = progress.errorKey
      ? formatError({ errorKey: progress.errorKey, errorArg: progress.errorArg })
      : (item.errorMessage ?? t('errOperation'));
    return t('channelFailed', title, error);
  }
  return t(job.action === 'subscribe' ? 'subscribedTo' : 'unsubscribedFrom', title);
}

export function getJobMessage(job: TransferJob): string {
  if (job.status === 'paused') return t('pausedByUser');
  if (job.status === 'rate_limited') {
    return t(job.items[job.cursor]?.errorCode === 'DAILY_CAP' ? 'errDaily' : 'errLimit');
  }
  if (job.status === 'running' && job.progress) return formatJobProgress(job, job.progress);
  return job.lastMessage ?? t('working');
}

export function getJobCounts(job: TransferJob): {
  total: number;
  succeeded: number;
  skipped: number;
  failed: number;
  rateLimited: number;
  pending: number;
  processed: number;
} {
  let succeeded = 0;
  let skipped = 0;
  let failed = 0;
  let rateLimited = 0;
  let pending = 0;

  for (const item of job.items) {
    if (item.status === 'success') succeeded++;
    else if (item.status === 'skipped') skipped++;
    else if (item.status === 'failed') failed++;
    else if (item.status === 'rate_limited') rateLimited++;
    else pending++;
  }

  const total = job.items.length;
  const processed = total - pending - rateLimited;
  return { total, succeeded, skipped, failed, rateLimited, pending, processed };
}

export function computeNextDelayMs(
  job: TransferJob,
  processedCount: number,
  randomFn: () => number = Math.random,
): number {
  const { minDelayMs, maxDelayMs, batchPauseEvery, batchPauseMs } = job.pacing;
  const span = Math.max(0, maxDelayMs - minDelayMs);
  const jittered = minDelayMs + Math.round(span * randomFn());
  if (batchPauseEvery > 0 && processedCount > 0 && processedCount % batchPauseEvery === 0) {
    return jittered + batchPauseMs;
  }
  return jittered;
}

export async function startJob(
  payload: StartJobPayload,
  deps: Pick<JobEngineDeps, 'storage' | 'onBadgeUpdate' | 'onScheduleAlarm' | 'now'>,
): Promise<TransferJob> {
  const storage = deps.storage ?? chromeStorageBackend;
  const nowFn = deps.now ?? Date.now;
  const timestamp = nowFn();

  let backupSnapshotId: string | undefined;
  if (payload.action === 'unsubscribe' && payload.channels.length > 0) {
    const backup = createSnapshotObject({
      name: t('backupName', payload.channels.length),
      source: 'pre-unsubscribe-backup',
      channels: payload.channels,
      accountName: payload.targetAccountTitle,
    });
    await saveSnapshot(backup, storage);
    backupSnapshotId = backup.id;
  }

  const items: JobItem[] = payload.channels.map((channel) => ({
    channel,
    status: 'pending',
    attempts: 0,
  }));

  const job: TransferJob = {
    id: crypto.randomUUID(),
    action: payload.action,
    status: 'running',
    createdAt: timestamp,
    startedAt: timestamp,
    targetAccountTitle: payload.targetAccountTitle,
    backupSnapshotId,
    bellSync: payload.bellSync,
    pacing: payload.pacing,
    cursor: 0,
    items,
    progress: 'queued',
  };

  job.lastMessage = getJobMessage(job);
  await setActiveJob(job, storage);
  await deps.onBadgeUpdate?.(formatProgress(0, items.length), '#E11D48');
  await deps.onScheduleAlarm?.(ALARM_WATCHDOG, { periodInMinutes: 0.5 });

  return job;
}

export interface StepOutcome {
  job: TransferJob | null;
  shouldContinue: boolean;
  nextDelayMs: number;
}

/**
 * Processes exactly one pending item by index and persists updated state immediately.
 */
export async function processNextJobItem(deps: JobEngineDeps): Promise<StepOutcome> {
  const storage = deps.storage ?? chromeStorageBackend;
  const nowFn = deps.now ?? Date.now;
  const randomFn = deps.random ?? Math.random;

  const job = await getActiveJob(storage);
  if (job?.status !== 'running') {
    return { job, shouldContinue: false, nextDelayMs: 0 };
  }

  const nextIdx = job.items.findIndex(
    (item, idx) => idx >= job.cursor && item.status === 'pending',
  );
  if (nextIdx === -1) {
    const completedJob: TransferJob = {
      ...job,
      status: 'completed',
      completedAt: nowFn(),
      lastMessage: t('statusCompleted'),
    };
    await setActiveJob(completedJob, storage);
    await archiveJobToHistory(completedJob, storage);
    await deps.onClearAlarm?.(ALARM_WATCHDOG);
    await deps.onBadgeUpdate?.('', undefined);

    const settings = await getSettings(storage);
    if (settings.notifyOnComplete) {
      const counts = getJobCounts(completedJob);
      await deps.onNotify?.(t('completeTitle'), formatResults(counts));
    }

    return { job: completedJob, shouldContinue: false, nextDelayMs: 0 };
  }

  const currentItem = job.items[nextIdx]!;
  const settings = await getSettings(storage);

  const result = await deps.executeItem({
    action: job.action,
    channel: currentItem.channel,
    bellSync: job.bellSync,
    preferDomFallback: settings.preferDomFallback,
  });

  // Re-check storage in case the user paused or cancelled while the network call was in flight
  const latestJob = await getActiveJob(storage);
  if (!latestJob || latestJob.status === 'cancelled') {
    return { job: latestJob, shouldContinue: false, nextDelayMs: 0 };
  }

  const updatedItems = [...latestJob.items];
  const prevItem = updatedItems[nextIdx]!;
  const updatedChannel: ChannelRecord = result.resolvedChannelId
    ? { ...prevItem.channel, channelId: result.resolvedChannelId }
    : prevItem.channel;

  const errorMessage = result.errorDetail ? formatError(result.errorDetail) : result.errorMessage;
  if (result.ok) {
    updatedItems[nextIdx] = {
      ...prevItem,
      channel: updatedChannel,
      status: result.skipped ? 'skipped' : 'success',
      attempts: prevItem.attempts + 1,
      updatedAt: nowFn(),
      errorCode: undefined,
      errorMessage: undefined,
    };

    if (!result.skipped) {
      await incrementDailyCount(latestJob.action, storage);
    }
  } else if (result.errorCode === 'RATE_LIMIT' || result.errorCode === 'DAILY_CAP') {
    const cooldownMs = result.errorCode === 'DAILY_CAP' ? 24 * 60 * 60 * 1000 : 15 * 60 * 1000;
    const resumeAfter = nowFn() + cooldownMs;

    updatedItems[nextIdx] = {
      ...prevItem,
      channel: updatedChannel,
      status: 'rate_limited',
      attempts: prevItem.attempts + 1,
      updatedAt: nowFn(),
      errorCode: result.errorCode,
      errorMessage: errorMessage ?? t('errLimit'),
    };

    const pausedJob: TransferJob = {
      ...latestJob,
      status: 'rate_limited',
      resumeAfter,
      cursor: nextIdx,
      items: updatedItems,
      lastMessage: errorMessage ?? t('errLimit'),
    };

    await setActiveJob(pausedJob, storage);
    await archiveJobToHistory(pausedJob, storage);
    await deps.onClearAlarm?.(ALARM_WATCHDOG);
    await deps.onScheduleAlarm?.(ALARM_COOLDOWN, {
      delayInMinutes: Math.max(1, Math.round(cooldownMs / 60000)),
    });
    await deps.onBadgeUpdate?.('…', '#F59E0B');

    if (settings.notifyOnComplete) {
      await deps.onNotify?.(t('pausedTitle'), t('pausedBody'));
    }

    return { job: pausedJob, shouldContinue: false, nextDelayMs: 0 };
  } else {
    updatedItems[nextIdx] = {
      ...prevItem,
      channel: updatedChannel,
      status: 'failed',
      attempts: prevItem.attempts + 1,
      updatedAt: nowFn(),
      errorCode: result.errorCode ?? 'UNKNOWN',
      errorMessage: errorMessage ?? t('errOperation'),
    };
  }

  const nextCursor = nextIdx + 1;
  const remainingPending = updatedItems.some(
    (item, idx) => idx >= nextCursor && item.status === 'pending',
  );

  const progress = { index: nextIdx, ...result.errorDetail };
  const nextJob: TransferJob = {
    ...latestJob,
    cursor: nextCursor,
    items: updatedItems,
    usedFallbackEngine: latestJob.usedFallbackEngine || result.usedFallback,
    status: remainingPending ? (latestJob.status === 'paused' ? 'paused' : 'running') : 'completed',
    completedAt: remainingPending ? undefined : nowFn(),
    progress,
  };
  nextJob.lastMessage = formatJobProgress(nextJob, progress);

  await setActiveJob(nextJob, storage);

  const counts = getJobCounts(nextJob);
  if (!remainingPending) {
    await archiveJobToHistory(nextJob, storage);
    await deps.onClearAlarm?.(ALARM_WATCHDOG);
    await deps.onBadgeUpdate?.('', undefined);

    if (settings.notifyOnComplete) {
      await deps.onNotify?.(t('completeTitle'), formatResults(counts));
    }

    return { job: nextJob, shouldContinue: false, nextDelayMs: 0 };
  }

  await deps.onBadgeUpdate?.(formatProgress(counts.processed, counts.total), '#E11D48');

  if (nextJob.status !== 'running') {
    return { job: nextJob, shouldContinue: false, nextDelayMs: 0 };
  }

  const delayMs = computeNextDelayMs(nextJob, counts.processed, randomFn);
  return { job: nextJob, shouldContinue: true, nextDelayMs: delayMs };
}

export async function pauseJob(
  deps: Pick<JobEngineDeps, 'storage' | 'onBadgeUpdate' | 'onClearAlarm'>,
): Promise<TransferJob | null> {
  const storage = deps.storage ?? chromeStorageBackend;
  const job = await getActiveJob(storage);
  if (job?.status !== 'running') return job;

  const updated: TransferJob = {
    ...job,
    status: 'paused',
    lastMessage: t('pausedByUser'),
  };
  await setActiveJob(updated, storage);
  await deps.onClearAlarm?.(ALARM_WATCHDOG);
  await deps.onBadgeUpdate?.('Ⅱ', '#64748B');
  return updated;
}

export async function resumeJob(
  deps: Pick<JobEngineDeps, 'storage' | 'onBadgeUpdate' | 'onScheduleAlarm' | 'onClearAlarm'>,
): Promise<TransferJob | null> {
  const storage = deps.storage ?? chromeStorageBackend;
  const job = await getActiveJob(storage);
  if (!job) return null;
  if (job.status !== 'paused' && job.status !== 'rate_limited') return job;

  // Convert any rate_limited items back to pending so they are processed cleanly
  const items: JobItem[] = job.items.map((item) =>
    item.status === 'rate_limited' ? { ...item, status: 'pending' } : item,
  );
  const firstPending = items.findIndex((i) => i.status === 'pending');
  if (firstPending === -1) return job;

  const updated: TransferJob = {
    ...job,
    status: 'running',
    resumeAfter: undefined,
    cursor: firstPending,
    items,
    progress: 'resuming',
    lastMessage: t('resuming'),
  };

  await setActiveJob(updated, storage);
  await deps.onClearAlarm?.(ALARM_COOLDOWN);
  await deps.onScheduleAlarm?.(ALARM_WATCHDOG, { periodInMinutes: 0.5 });

  const counts = getJobCounts(updated);
  await deps.onBadgeUpdate?.(formatProgress(counts.processed, counts.total), '#E11D48');
  return updated;
}

export async function cancelJob(
  deps: Pick<JobEngineDeps, 'storage' | 'onBadgeUpdate' | 'onClearAlarm' | 'now'>,
): Promise<TransferJob | null> {
  const storage = deps.storage ?? chromeStorageBackend;
  const nowFn = deps.now ?? Date.now;
  const job = await getActiveJob(storage);
  if (!job) return null;

  const cancelled: TransferJob = {
    ...job,
    status: 'cancelled',
    completedAt: nowFn(),
    lastMessage: t('cancelledByUser'),
  };
  await setActiveJob(cancelled, storage);
  await archiveJobToHistory(cancelled, storage);
  await deps.onClearAlarm?.(ALARM_WATCHDOG);
  await deps.onClearAlarm?.(ALARM_COOLDOWN);
  await deps.onBadgeUpdate?.('', undefined);
  return cancelled;
}

export async function retryFailedItems(
  jobId: string | undefined,
  deps: Pick<JobEngineDeps, 'storage' | 'onBadgeUpdate' | 'onScheduleAlarm' | 'now'>,
): Promise<TransferJob | null> {
  const storage = deps.storage ?? chromeStorageBackend;
  const nowFn = deps.now ?? Date.now;

  let sourceJob = await getActiveJob(storage);
  if (jobId && (!sourceJob || sourceJob.id !== jobId)) {
    const history = await getJobHistory(storage);
    sourceJob = history.find((h) => h.id === jobId) ?? null;
  }
  if (!sourceJob) return null;

  const hasRetryable = sourceJob.items.some(
    (item) => item.status === 'failed' || item.status === 'rate_limited',
  );
  if (!hasRetryable) return null;

  const resetItems: JobItem[] = sourceJob.items.map((item) =>
    item.status === 'failed' || item.status === 'rate_limited'
      ? {
          ...item,
          status: 'pending',
          errorCode: undefined,
          errorMessage: undefined,
        }
      : item,
  );

  const firstPending = resetItems.findIndex((i) => i.status === 'pending');

  const retriedJob: TransferJob = {
    ...sourceJob,
    id: crypto.randomUUID(),
    status: 'running',
    createdAt: nowFn(),
    startedAt: nowFn(),
    completedAt: undefined,
    resumeAfter: undefined,
    cursor: Math.max(firstPending, 0),
    items: resetItems,
    progress: 'retrying',
    lastMessage: t('retrying'),
  };

  await setActiveJob(retriedJob, storage);
  await deps.onScheduleAlarm?.(ALARM_WATCHDOG, { periodInMinutes: 0.5 });

  const counts = getJobCounts(retriedJob);
  await deps.onBadgeUpdate?.(formatProgress(counts.processed, counts.total), '#E11D48');
  return retriedJob;
}
