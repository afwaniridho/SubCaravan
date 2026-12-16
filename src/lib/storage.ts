import { z } from 'zod';
import { getLocale, setLanguage, t } from './i18n';
import {
  type ChannelRecord,
  type DailyStats,
  DailyStatsSchema,
  type PacingConfig,
  type PacingPreset,
  type RatingPromptState,
  RatingPromptStateSchema,
  type Snapshot,
  SnapshotSchema,
  type SnapshotSource,
  type TransferJob,
  TransferJobSchema,
  type UserSettings,
  UserSettingsSchema,
} from './types';

export const STORAGE_KEYS = {
  snapshots: 'subcaravan:v1:snapshots',
  activeJob: 'subcaravan:v1:activeJob',
  history: 'subcaravan:v1:history',
  settings: 'subcaravan:v1:settings',
  dailyStats: 'subcaravan:v1:dailyStats',
  ratingPrompt: 'subcaravan:v1:ratingPrompt',
} as const;

export const DEFAULT_RATING_PROMPT_STATE: RatingPromptState = {
  dismissed: false,
  rated: false,
  completedActions: 0,
};

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'auto',
  theme: 'system',
  defaultPacing: 'safe',
  customMinDelayMs: 1800,
  customMaxDelayMs: 3500,
  defaultBellSync: 'keep-default',
  notifyOnComplete: true,
  preferDomFallback: false,
};

export const PACING_PRESETS: Record<Exclude<PacingPreset, 'custom'>, PacingConfig> = {
  safe: {
    preset: 'safe',
    minDelayMs: 1800,
    maxDelayMs: 3500,
    batchPauseEvery: 25,
    batchPauseMs: 15000,
  },
  balanced: {
    preset: 'balanced',
    minDelayMs: 900,
    maxDelayMs: 1600,
    batchPauseEvery: 40,
    batchPauseMs: 8000,
  },
};

export const YOUTUBE_DAILY_SAFE_CAP = 75;

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildPacingConfig(settings: UserSettings, preset?: PacingPreset): PacingConfig {
  const chosen = preset ?? settings.defaultPacing;
  if (chosen === 'safe' || chosen === 'balanced') {
    return PACING_PRESETS[chosen];
  }
  const min = Math.max(250, settings.customMinDelayMs);
  const max = Math.max(min, settings.customMaxDelayMs);
  return {
    preset: 'custom',
    minDelayMs: min,
    maxDelayMs: max,
    batchPauseEvery: 30,
    batchPauseMs: 10000,
  };
}

export interface StorageBackend {
  get(keys: string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string[]): Promise<void>;
}

export const chromeStorageBackend: StorageBackend = {
  async get(keys) {
    return await chrome.storage.local.get(keys);
  },
  async set(items) {
    await chrome.storage.local.set(items);
  },
  async remove(keys) {
    await chrome.storage.local.remove(keys);
  },
};

export async function getSettings(backend = chromeStorageBackend): Promise<UserSettings> {
  const res = await backend.get([STORAGE_KEYS.settings]);
  const parsed = UserSettingsSchema.safeParse(res[STORAGE_KEYS.settings]);
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

export async function saveSettings(
  settings: UserSettings,
  backend = chromeStorageBackend,
): Promise<void> {
  await backend.set({ [STORAGE_KEYS.settings]: settings });
}

// One subscription per extension page or worker. Serialize catalog loads so a
// slower read can never overwrite a newer selection.
export function watchSettings(onChange?: (settings: UserSettings) => void) {
  async function refresh() {
    const settings = await getSettings().catch(() => DEFAULT_SETTINGS);
    await setLanguage(settings.language);
    onChange?.(settings);
  }

  let pending = refresh();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[STORAGE_KEYS.settings]) {
      pending = pending.then(refresh);
    }
  });
  return () => pending;
}

export async function getSnapshots(backend = chromeStorageBackend): Promise<Snapshot[]> {
  const res = await backend.get([STORAGE_KEYS.snapshots]);
  const parsed = z.array(SnapshotSchema).safeParse(res[STORAGE_KEYS.snapshots]);
  return parsed.success ? parsed.data : [];
}

export function createSnapshotObject(params: {
  name: string;
  source: SnapshotSource;
  channels: ChannelRecord[];
  accountName?: string;
}): Snapshot {
  return {
    id: crypto.randomUUID(),
    name:
      params.name.trim() ||
      t('snapshotName', new Intl.DateTimeFormat(getLocale()).format(new Date())),
    createdAt: Date.now(),
    source: params.source,
    accountName: params.accountName,
    channels: params.channels,
  };
}

export async function saveSnapshot(
  snapshot: Snapshot,
  backend = chromeStorageBackend,
): Promise<Snapshot[]> {
  const list = await getSnapshots(backend);
  const existingIdx = list.findIndex((s) => s.id === snapshot.id);
  const next =
    existingIdx >= 0
      ? list.map((s, idx) => (idx === existingIdx ? snapshot : s))
      : [snapshot, ...list];
  await backend.set({ [STORAGE_KEYS.snapshots]: next });
  return next;
}

export async function deleteSnapshot(
  id: string,
  backend = chromeStorageBackend,
): Promise<Snapshot[]> {
  const list = await getSnapshots(backend);
  const next = list.filter((s) => s.id !== id);
  await backend.set({ [STORAGE_KEYS.snapshots]: next });
  return next;
}

export async function getActiveJob(backend = chromeStorageBackend): Promise<TransferJob | null> {
  const res = await backend.get([STORAGE_KEYS.activeJob]);
  if (!res[STORAGE_KEYS.activeJob]) return null;
  const parsed = TransferJobSchema.safeParse(res[STORAGE_KEYS.activeJob]);
  return parsed.success ? parsed.data : null;
}

export async function setActiveJob(
  job: TransferJob | null,
  backend = chromeStorageBackend,
): Promise<void> {
  if (!job) {
    await backend.remove([STORAGE_KEYS.activeJob]);
  } else {
    await backend.set({ [STORAGE_KEYS.activeJob]: job });
  }
}

export async function getJobHistory(backend = chromeStorageBackend): Promise<TransferJob[]> {
  const res = await backend.get([STORAGE_KEYS.history]);
  const parsed = z.array(TransferJobSchema).safeParse(res[STORAGE_KEYS.history]);
  return parsed.success ? parsed.data : [];
}

export async function archiveJobToHistory(
  job: TransferJob,
  backend = chromeStorageBackend,
): Promise<TransferJob[]> {
  const history = await getJobHistory(backend);
  const filtered = history.filter((h) => h.id !== job.id);
  const next = [job, ...filtered].slice(0, 30);
  await backend.set({ [STORAGE_KEYS.history]: next });
  return next;
}

export async function getDailyStats(backend = chromeStorageBackend): Promise<DailyStats> {
  const today = getLocalDateString();
  const res = await backend.get([STORAGE_KEYS.dailyStats]);
  const parsed = DailyStatsSchema.safeParse(res[STORAGE_KEYS.dailyStats]);
  if (parsed.success && parsed.data.date === today) {
    return parsed.data;
  }
  return { date: today, subscribeCount: 0, unsubscribeCount: 0 };
}

export async function incrementDailyCount(
  kind: 'subscribe' | 'unsubscribe',
  backend = chromeStorageBackend,
): Promise<DailyStats> {
  const current = await getDailyStats(backend);
  const next: DailyStats = {
    date: current.date,
    subscribeCount: current.subscribeCount + (kind === 'subscribe' ? 1 : 0),
    unsubscribeCount: current.unsubscribeCount + (kind === 'unsubscribe' ? 1 : 0),
  };
  await backend.set({ [STORAGE_KEYS.dailyStats]: next });
  return next;
}

export async function getRatingPromptState(
  backend = chromeStorageBackend,
): Promise<RatingPromptState> {
  const res = await backend.get([STORAGE_KEYS.ratingPrompt]);
  const parsed = RatingPromptStateSchema.safeParse(res[STORAGE_KEYS.ratingPrompt]);
  return parsed.success ? parsed.data : DEFAULT_RATING_PROMPT_STATE;
}

export async function recordSuccessfulOutcome(
  increment = 1,
  backend = chromeStorageBackend,
): Promise<RatingPromptState> {
  const current = await getRatingPromptState(backend);
  const next: RatingPromptState = {
    ...current,
    completedActions: current.completedActions + Math.max(1, increment),
  };
  await backend.set({ [STORAGE_KEYS.ratingPrompt]: next });
  return next;
}

export async function dismissRatingPrompt(
  rated = false,
  backend = chromeStorageBackend,
): Promise<RatingPromptState> {
  const current = await getRatingPromptState(backend);
  const next: RatingPromptState = {
    ...current,
    dismissed: true,
    rated: current.rated || rated,
  };
  await backend.set({ [STORAGE_KEYS.ratingPrompt]: next });
  return next;
}

export function shouldShowRatingPrompt(state: RatingPromptState, succeededInRun = 0): boolean {
  if (state.dismissed || state.rated) return false;
  return succeededInRun >= 3 || state.completedActions >= 2;
}

export async function clearAllLocalData(backend = chromeStorageBackend): Promise<void> {
  await backend.remove([
    STORAGE_KEYS.snapshots,
    STORAGE_KEYS.activeJob,
    STORAGE_KEYS.history,
    STORAGE_KEYS.dailyStats,
  ]);
}
