import { z } from 'zod';
import type { ErrorKey } from './i18n';
import { type Language, languageNames } from './languages';

export const BellPreferenceSchema = z.enum(['all', 'personalized', 'none', 'unknown']);
export type BellPreference = z.infer<typeof BellPreferenceSchema>;

export const NotificationParamsSchema = z.object({
  all: z.string().optional(),
  personalized: z.string().optional(),
  none: z.string().optional(),
});
export type NotificationParams = z.infer<typeof NotificationParamsSchema>;

export const ChannelRecordSchema = z.object({
  channelId: z.string(),
  handle: z.string().optional(),
  title: z.string(),
  avatarUrl: z.string().optional(),
  subscriberText: z.string().optional(),
  bell: BellPreferenceSchema.optional(),
  notificationParams: NotificationParamsSchema.optional(),
});
export type ChannelRecord = z.infer<typeof ChannelRecordSchema>;

export const AccountIdentitySchema = z.object({
  channelId: z.string().optional(),
  title: z.string(),
  handle: z.string().optional(),
  avatarUrl: z.string().optional(),
  isBrandAccount: z.boolean(),
  delegatedSessionId: z.string().optional(),
  sessionIndex: z.string(),
});
export type AccountIdentity = z.infer<typeof AccountIdentitySchema>;

export const SnapshotSourceSchema = z.enum([
  'capture',
  'takeout-zip',
  'csv',
  'json',
  'opml',
  'manual',
  'pre-unsubscribe-backup',
]);
export type SnapshotSource = z.infer<typeof SnapshotSourceSchema>;

export const SnapshotSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.number(),
  source: SnapshotSourceSchema,
  accountName: z.string().optional(),
  channels: z.array(ChannelRecordSchema),
});
export type Snapshot = z.infer<typeof SnapshotSchema>;

export const PacingPresetSchema = z.enum(['safe', 'balanced', 'custom']);
export type PacingPreset = z.infer<typeof PacingPresetSchema>;

export const JobActionSchema = z.enum(['subscribe', 'unsubscribe']);
export type JobAction = z.infer<typeof JobActionSchema>;

export const BellSyncModeSchema = z.enum([
  'keep-default',
  'preserve-source',
  'all',
  'personalized',
  'none',
]);
export type BellSyncMode = z.infer<typeof BellSyncModeSchema>;

export const AdapterErrorCodeSchema = z.enum([
  'RATE_LIMIT',
  'DAILY_CAP',
  'TOTAL_CAP',
  'NOT_FOUND',
  'AUTH',
  'SCHEMA_CHANGED',
  'NETWORK',
  'NO_YOUTUBE_TAB',
  'UNKNOWN',
]);
export type AdapterErrorCode = z.infer<typeof AdapterErrorCodeSchema>;

export const JobItemStatusSchema = z.enum([
  'pending',
  'success',
  'skipped',
  'failed',
  'rate_limited',
]);
export type JobItemStatus = z.infer<typeof JobItemStatusSchema>;

export const JobItemSchema = z.object({
  channel: ChannelRecordSchema,
  status: JobItemStatusSchema,
  errorCode: AdapterErrorCodeSchema.optional(),
  errorMessage: z.string().optional(),
  attempts: z.number().int().nonnegative(),
  updatedAt: z.number().optional(),
});
export type JobItem = z.infer<typeof JobItemSchema>;

export const JobStatusSchema = z.enum([
  'running',
  'paused',
  'rate_limited',
  'completed',
  'cancelled',
]);
export type JobStatus = z.infer<typeof JobStatusSchema>;

export const PacingConfigSchema = z.object({
  preset: PacingPresetSchema,
  minDelayMs: z.number().int().min(200),
  maxDelayMs: z.number().int().min(200),
  batchPauseEvery: z.number().int().min(0),
  batchPauseMs: z.number().int().min(0),
});
export type PacingConfig = z.infer<typeof PacingConfigSchema>;

// Older jobs only have a rendered lastMessage. Keep enough context to
// translate new progress updates while a job is running.
const JobProgressSchema = z.union([
  z.enum(['queued', 'resuming', 'retrying']),
  z.object({
    index: z.number().int().nonnegative(),
    errorKey: z.string().optional(),
    errorArg: z.string().optional(),
  }),
]);
export type JobProgress = z.infer<typeof JobProgressSchema>;

export const TransferJobSchema = z.object({
  id: z.string(),
  action: JobActionSchema,
  status: JobStatusSchema,
  createdAt: z.number(),
  startedAt: z.number(),
  completedAt: z.number().optional(),
  resumeAfter: z.number().optional(),
  targetAccountTitle: z.string().optional(),
  backupSnapshotId: z.string().optional(),
  bellSync: BellSyncModeSchema,
  pacing: PacingConfigSchema,
  cursor: z.number().int().nonnegative(),
  items: z.array(JobItemSchema),
  lastMessage: z.string().optional(),
  progress: JobProgressSchema.optional(),
  usedFallbackEngine: z.boolean().optional(),
});
export type TransferJob = z.infer<typeof TransferJobSchema>;

export const DailyStatsSchema = z.object({
  date: z.string(),
  subscribeCount: z.number().int().nonnegative(),
  unsubscribeCount: z.number().int().nonnegative(),
});
export type DailyStats = z.infer<typeof DailyStatsSchema>;

export const ThemePreferenceSchema = z.enum(['system', 'light', 'dark']);
export type ThemePreference = z.infer<typeof ThemePreferenceSchema>;

export const MIN_DELAY_MS = 250;
export const MAX_DELAY_MS = 60000;

const delayMs = z
  .number()
  .finite()
  .transform((value) => Math.min(MAX_DELAY_MS, Math.max(MIN_DELAY_MS, Math.round(value))));

export const UserSettingsSchema = z.object({
  language: z.enum(['auto', ...(Object.keys(languageNames) as Language[])]).catch('auto'),
  theme: ThemePreferenceSchema.catch('system'),
  defaultPacing: PacingPresetSchema.catch('safe'),
  customMinDelayMs: delayMs.catch(1800),
  customMaxDelayMs: delayMs.catch(3500),
  defaultBellSync: BellSyncModeSchema.catch('keep-default'),
  notifyOnComplete: z.boolean().catch(true),
  preferDomFallback: z.boolean().catch(false),
});
export type UserSettings = z.infer<typeof UserSettingsSchema>;

export const RatingPromptStateSchema = z.object({
  dismissed: z.boolean(),
  rated: z.boolean(),
  completedActions: z.number().int().nonnegative(),
});
export type RatingPromptState = z.infer<typeof RatingPromptStateSchema>;

export type StartJobPayload = {
  action: JobAction;
  channels: ChannelRecord[];
  bellSync: BellSyncMode;
  pacing: PacingConfig;
  targetAccountTitle?: string;
};

export type ExtensionMessage =
  | { type: 'DETECT_ACCOUNT' }
  | { type: 'CAPTURE_SUBSCRIPTIONS'; saveSnapshotName?: string }
  | { type: 'START_JOB'; payload: StartJobPayload }
  | { type: 'PAUSE_JOB' }
  | { type: 'RESUME_JOB' }
  | { type: 'CANCEL_JOB' }
  | { type: 'RETRY_FAILED'; jobId?: string }
  | { type: 'OPEN_WORKSPACE' }
  | { type: 'OPEN_YOUTUBE' };

export interface ErrorDetail {
  errorKey: ErrorKey;
  errorArg?: string;
}

export type ExtensionResponse<T = unknown> =
  | { ok: true; data: T }
  | ({ ok: false; error: string; code?: AdapterErrorCode } & ErrorDetail);

export type CaptureProgressEvent = {
  type: 'CAPTURE_PROGRESS';
  count: number;
  page: number;
};

export type BridgeRequest =
  | { kind: 'DETECT_ACCOUNT' }
  | { kind: 'CAPTURE_CHANNELS' }
  | { kind: 'RESOLVE_HANDLE'; handle: string }
  | {
      kind: 'EXECUTE_SUBSCRIPTION';
      action: JobAction;
      channel: ChannelRecord;
      bellSync: BellSyncMode;
      preferDomFallback: boolean;
    };

// The YouTube MAIN world cannot access chrome.i18n. Format errors in the worker.
export type BridgeFailure = ErrorDetail & {
  ok: false;
  code: AdapterErrorCode;
};

export type BridgeResponse<T = unknown> =
  | { ok: true; data: T; usedFallback?: boolean }
  | BridgeFailure;
