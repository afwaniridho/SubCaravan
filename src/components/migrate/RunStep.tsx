import { Pause, Play, Square } from 'lucide-react';
import {
  channelCount,
  formatNumber,
  formatPacingRange,
  formatProgress,
  formatUnit,
  isolate,
  t,
} from '../../lib/i18n';
import { getJobCounts } from '../../lib/jobEngine';
import { formatDurationMs } from '../../lib/runtime';
import { PACING_PRESETS, YOUTUBE_DAILY_SAFE_CAP } from '../../lib/storage';
import type {
  AccountIdentity,
  BellSyncMode,
  DailyStats,
  JobAction,
  PacingPreset,
  TransferJob,
  UserSettings,
} from '../../lib/types';
import { BellSelect } from '../SelectField';

interface RunStepProps {
  account: AccountIdentity | null;
  selectedCount: number;
  dailyStats: DailyStats;
  settings: UserSettings;
  action: JobAction;
  pacingPreset: PacingPreset;
  bellSync: BellSyncMode;
  startingJob: boolean;
  activeJob: TransferJob | null;
  activeJobIsRunning: boolean;
  onActionChange: (action: JobAction) => void;
  onPacingChange: (preset: PacingPreset) => void;
  onBellSyncChange: (mode: BellSyncMode) => void;
  onBack: () => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
}

function jobMessage(job: TransferJob): string {
  if (job.status === 'paused') return t('pausedByUser');
  if (job.status === 'rate_limited') {
    return t(job.items[job.cursor]?.errorCode === 'DAILY_CAP' ? 'errDaily' : 'errLimit');
  }
  return job.lastMessage ?? t('working');
}

export function RunStep({
  account,
  selectedCount,
  dailyStats,
  settings,
  action,
  pacingPreset,
  bellSync,
  startingJob,
  activeJob,
  activeJobIsRunning,
  onActionChange,
  onPacingChange,
  onBellSyncChange,
  onBack,
  onStart,
  onPause,
  onResume,
  onCancel,
}: RunStepProps) {
  const jobCounts = activeJob ? getJobCounts(activeJob) : null;

  if (!activeJobIsRunning) {
    return (
      <section className="sc-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold tracking-tight">{t('transferConfig')}</h2>
            <p className="text-[12px] text-[var(--sc-muted)] tabular-nums">
              {account
                ? t('queuedFor', isolate(account.title), channelCount(selectedCount))
                : t('queued', channelCount(selectedCount))}
            </p>
          </div>
          <span className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)] tabular-nums">
            {t('today', formatProgress(dailyStats.subscribeCount, YOUTUBE_DAILY_SAFE_CAP))}
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-[12px] font-medium text-[var(--sc-muted)] block">
            {t('action')}
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 sc-inner bg-[var(--sc-surface-subtle)]">
            <button
              type="button"
              onClick={() => onActionChange('subscribe')}
              className={`sc-btn py-1.5 px-3 rounded-[8px] text-[12.5px] font-medium cursor-pointer ${
                action === 'subscribe'
                  ? 'bg-[var(--sc-surface)] text-[var(--sc-text)] shadow-xs'
                  : 'text-[var(--sc-muted)]'
              }`}
            >
              {t('subscribe')}
            </button>
            <button
              type="button"
              onClick={() => onActionChange('unsubscribe')}
              className={`sc-btn py-1.5 px-3 rounded-[8px] text-[12.5px] font-medium cursor-pointer ${
                action === 'unsubscribe'
                  ? 'bg-[var(--sc-surface)] text-[#D91B42] shadow-xs'
                  : 'text-[var(--sc-muted)]'
              }`}
            >
              {t('bulkUnsubscribe')}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[12px] font-medium text-[var(--sc-muted)] block">
            {t('pacing')}
          </span>
          <div className="grid min-[440px]:grid-cols-3 gap-1.5">
            {(
              [
                {
                  id: 'safe',
                  title: t('safe'),
                  sub: formatPacingRange(PACING_PRESETS.safe),
                },
                {
                  id: 'balanced',
                  title: t('balanced'),
                  sub: formatPacingRange(PACING_PRESETS.balanced),
                },
                {
                  id: 'custom',
                  title: t('custom'),
                  sub: `${formatUnit(settings.customMinDelayMs, 'millisecond')}+`,
                },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onPacingChange(p.id)}
                className={`sc-btn flex min-[440px]:block items-center justify-between gap-2 p-2.5 sc-inner border text-start cursor-pointer ${
                  pacingPreset === p.id
                    ? 'border-[var(--sc-accent)] bg-[var(--sc-accent-soft)]/50'
                    : 'border-[var(--sc-border)] bg-[var(--sc-surface-subtle)]/50'
                }`}
              >
                <div className="text-[12.5px] font-semibold">{p.title}</div>
                <div className="text-[11px] text-[var(--sc-muted)] tabular-nums">{p.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {action === 'subscribe' && (
          <BellSelect
            id="sc-bell-sync"
            label={t('bellPreference')}
            value={bellSync}
            onChange={onBellSyncChange}
          />
        )}

        {selectedCount > YOUTUBE_DAILY_SAFE_CAP && action === 'subscribe' && (
          <div className="p-2.5 sc-inner bg-[var(--sc-warn)]/10 border border-[var(--sc-warn)]/25 text-[12px] text-[var(--sc-text)] leading-relaxed">
            {t('limitWarning', YOUTUBE_DAILY_SAFE_CAP)}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="sc-btn sc-btn-hover px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] text-[12.5px] font-medium cursor-pointer"
          >
            {t('back')}
          </button>
          <button
            type="button"
            disabled={startingJob || selectedCount === 0}
            onClick={onStart}
            className={`sc-btn sc-btn-hover px-4 py-2 sc-inner text-white text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
              action === 'unsubscribe' ? 'bg-[#D91B42]' : 'bg-[var(--sc-accent)]'
            }`}
          >
            <Play className="w-3.5 h-3.5" strokeWidth={2} />
            {action === 'unsubscribe'
              ? t('startUnsubscribe', selectedCount)
              : t('startSubscribe', selectedCount)}
          </button>
        </div>
      </section>
    );
  }

  if (!activeJob || !jobCounts) return null;

  return (
    <section className="sc-card p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-semibold">
            {activeJob.action === 'subscribe' ? t('subscribing') : t('unsubscribing')}
          </h2>
          <p role="status" aria-live="polite" className="text-[12px] text-[var(--sc-muted)] mt-0.5">
            {jobMessage(activeJob)}
          </p>
        </div>
        <span className="text-[12.5px] font-semibold tabular-nums shrink-0">
          <bdi dir="ltr">{formatProgress(jobCounts.processed, jobCounts.total)}</bdi>
        </span>
      </div>

      <progress
        className="sc-progress"
        value={jobCounts.processed}
        max={Math.max(1, jobCounts.total)}
        aria-label={t('transferProgress')}
      />

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2 sc-inner bg-[var(--sc-surface-subtle)]/70">
          <div className="text-[15px] font-semibold text-[var(--sc-success)] tabular-nums">
            {formatNumber(jobCounts.succeeded)}
          </div>
          <div className="text-[11px] text-[var(--sc-muted)]">{t('succeeded')}</div>
        </div>
        <div className="p-2 sc-inner bg-[var(--sc-surface-subtle)]/70">
          <div className="text-[15px] font-semibold tabular-nums">
            {formatNumber(jobCounts.pending + jobCounts.rateLimited)}
          </div>
          <div className="text-[11px] text-[var(--sc-muted)]">{t('remaining')}</div>
        </div>
        <div className="p-2 sc-inner bg-[var(--sc-surface-subtle)]/70">
          <div className="text-[15px] font-semibold text-[#D91B42] tabular-nums">
            {formatNumber(jobCounts.failed)}
          </div>
          <div className="text-[11px] text-[var(--sc-muted)]">{t('failed')}</div>
        </div>
      </div>

      {activeJob.status === 'rate_limited' && (
        <div className="p-3 sc-inner bg-[var(--sc-warn)]/12 border border-[var(--sc-warn)]/30 space-y-1.5">
          <div className="text-[12.5px] font-semibold text-[var(--sc-warn)]">
            {t('rateLimitHeading')}
          </div>
          <p className="text-[12px] text-[var(--sc-text)] leading-relaxed">
            {t('queued', channelCount(jobCounts.rateLimited + jobCounts.pending))}
            {activeJob.resumeAfter && (
              <span className="block">
                {t('cooldown', formatDurationMs(activeJob.resumeAfter - Date.now()))}
              </span>
            )}
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        {activeJob.status === 'running' ? (
          <button
            type="button"
            onClick={onPause}
            className="sc-btn sc-btn-hover flex-1 py-2 px-3 sc-inner bg-[var(--sc-surface-subtle)] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t('pause')}
          </button>
        ) : (
          <button
            type="button"
            onClick={onResume}
            className="sc-btn sc-btn-hover flex-1 py-2 px-3 sc-inner bg-[var(--sc-accent)] text-white text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t('resume')}
          </button>
        )}
        <button
          type="button"
          onClick={onCancel}
          className="sc-btn sc-btn-hover py-2 px-3 sc-inner bg-[#D91B42]/12 text-[#D91B42] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Square className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t('stop')}
        </button>
      </div>

      <p className="text-[11.5px] text-[var(--sc-muted)] text-center">{t('backgroundHint')}</p>
    </section>
  );
}
