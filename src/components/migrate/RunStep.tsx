import { Pause, Play, Square } from 'lucide-react';
import { getJobCounts } from '../../lib/jobEngine';
import { formatDurationMs } from '../../lib/runtime';
import { YOUTUBE_DAILY_SAFE_CAP } from '../../lib/storage';
import type {
  AccountIdentity,
  BellSyncMode,
  DailyStats,
  JobAction,
  PacingPreset,
  TransferJob,
  UserSettings,
} from '../../lib/types';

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
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold tracking-tight">Transfer Configuration</h2>
            <p className="text-[12px] text-[var(--sc-muted)] tabular-nums">
              {selectedCount} channel{selectedCount === 1 ? '' : 's'} queued
              {account ? ` for ${account.title}` : ''}
            </p>
          </div>
          <span className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)] tabular-nums">
            {dailyStats.subscribeCount}/{YOUTUBE_DAILY_SAFE_CAP} today
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-[12px] font-medium text-[var(--sc-muted)] block">Action</span>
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
              Subscribe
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
              Bulk Unsubscribe
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[12px] font-medium text-[var(--sc-muted)] block">
            Anti-Rate-Limit Pacing
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'safe', title: 'Safe', sub: '1.8–3.5s' },
                { id: 'balanced', title: 'Balanced', sub: '0.9–1.6s' },
                { id: 'custom', title: 'Custom', sub: `${settings.customMinDelayMs}ms+` },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onPacingChange(p.id)}
                className={`sc-btn p-2.5 sc-inner border text-left cursor-pointer ${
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
          <div className="space-y-1.5">
            <label
              htmlFor="sc-bell-sync"
              className="text-[12px] font-medium text-[var(--sc-muted)] block"
            >
              Notification Bell Preference
            </label>
            <select
              id="sc-bell-sync"
              value={bellSync}
              onChange={(e) => onBellSyncChange(e.target.value as BellSyncMode)}
              className="w-full px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px] focus:outline-none focus:border-[var(--sc-accent)]"
            >
              <option value="keep-default">Keep YouTube default</option>
              <option value="preserve-source">Mirror source snapshot bell</option>
              <option value="all">Set all to All notifications</option>
              <option value="personalized">Set all to Personalized</option>
              <option value="none">Set all to None</option>
            </select>
          </div>
        )}

        {selectedCount > YOUTUBE_DAILY_SAFE_CAP && action === 'subscribe' && (
          <div className="p-2.5 sc-inner bg-[var(--sc-warn)]/10 border border-[var(--sc-warn)]/25 text-[12px] text-[var(--sc-text)] leading-relaxed">
            YouTube allows roughly <strong className="tabular-nums">75</strong> rapid subscriptions
            per 24h. If YouTube pauses the queue, SubCaravan will save all remaining items and
            notify you when the cooldown ends.
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="sc-btn sc-btn-hover px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] text-[12.5px] font-medium cursor-pointer"
          >
            Back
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
              ? `Unsubscribe ${selectedCount}`
              : `Start Subscribe (${selectedCount})`}
          </button>
        </div>
      </section>
    );
  }

  if (!activeJob || !jobCounts) return null;

  return (
    <section className="sc-card p-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-semibold capitalize">
            {activeJob.action === 'subscribe' ? 'Subscribing' : 'Unsubscribing'} in Background
          </h2>
          <p role="status" aria-live="polite" className="text-[12px] text-[var(--sc-muted)] mt-0.5">
            {activeJob.lastMessage ?? 'Working…'}
          </p>
        </div>
        <span className="text-[12.5px] font-semibold tabular-nums">
          {jobCounts.processed}/{jobCounts.total}
        </span>
      </div>

      <progress
        className="sc-progress"
        value={jobCounts.processed}
        max={Math.max(1, jobCounts.total)}
        aria-label="Transfer progress"
      />

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2 sc-inner bg-[var(--sc-surface-subtle)]/70">
          <div className="text-[15px] font-semibold text-[var(--sc-success)] tabular-nums">
            {jobCounts.succeeded}
          </div>
          <div className="text-[11px] text-[var(--sc-muted)]">Succeeded</div>
        </div>
        <div className="p-2 sc-inner bg-[var(--sc-surface-subtle)]/70">
          <div className="text-[15px] font-semibold tabular-nums">
            {jobCounts.pending + jobCounts.rateLimited}
          </div>
          <div className="text-[11px] text-[var(--sc-muted)]">Remaining</div>
        </div>
        <div className="p-2 sc-inner bg-[var(--sc-surface-subtle)]/70">
          <div className="text-[15px] font-semibold text-[#D91B42] tabular-nums">
            {jobCounts.failed}
          </div>
          <div className="text-[11px] text-[var(--sc-muted)]">Failed</div>
        </div>
      </div>

      {activeJob.status === 'rate_limited' && (
        <div className="p-3 sc-inner bg-[var(--sc-warn)]/12 border border-[var(--sc-warn)]/30 space-y-1.5">
          <div className="text-[12.5px] font-semibold text-[var(--sc-warn)]">
            YouTube Rate Limit Reached — Queue Safely Paused
          </div>
          <p className="text-[12px] text-[var(--sc-text)] leading-relaxed">
            {jobCounts.rateLimited + jobCounts.pending} channels remain queued.
            {activeJob.resumeAfter &&
              ` Suggested cooldown: ${formatDurationMs(
                Math.max(0, activeJob.resumeAfter - Date.now()),
              )}.`}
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
            Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={onResume}
            className="sc-btn sc-btn-hover flex-1 py-2 px-3 sc-inner bg-[var(--sc-accent)] text-white text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
            Resume Queue
          </button>
        )}
        <button
          type="button"
          onClick={onCancel}
          className="sc-btn sc-btn-hover py-2 px-3 sc-inner bg-[#D91B42]/12 text-[#D91B42] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Square className="w-3.5 h-3.5" strokeWidth={1.75} />
          Stop
        </button>
      </div>

      <p className="text-[11.5px] text-[var(--sc-muted)] text-center">
        You can switch tabs or browse freely—progress runs in the background.
      </p>
    </section>
  );
}
