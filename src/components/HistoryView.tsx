import { Clock3, Download, RotateCcw } from 'lucide-react';
import { exportJobReportCsv, triggerDownload } from '../lib/importExport';
import { getJobCounts } from '../lib/jobEngine';
import { formatRelativeDate, sendCommand } from '../lib/runtime';
import type { TransferJob } from '../lib/types';

interface HistoryViewProps {
  history: TransferJob[];
  onSwitchToMigrate: () => void;
  onRefreshState: () => Promise<void>;
}

export function HistoryView({ history, onSwitchToMigrate, onRefreshState }: HistoryViewProps) {
  if (history.length === 0) {
    return (
      <div className="sc-card p-6 text-center space-y-2">
        <Clock3 className="w-6 h-6 text-[var(--sc-muted)] mx-auto" strokeWidth={1.5} />
        <div className="text-[13.5px] font-semibold">No transfer runs yet</div>
        <p className="text-[12px] text-[var(--sc-muted)] leading-relaxed">
          Completed, paused, and failed channel logs will stay saved here so you can audit or retry
          any run later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {history.map((job) => {
        const counts = getJobCounts(job);
        const retryable = counts.failed + counts.rateLimited;

        return (
          <article key={job.id} className="sc-card p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-semibold capitalize">{job.action}</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)]">
                    {job.status}
                  </span>
                </div>
                <p className="text-[11.5px] text-[var(--sc-muted)] tabular-nums mt-0.5">
                  {formatRelativeDate(job.createdAt)} · {counts.succeeded} ok · {counts.skipped}{' '}
                  skipped · {counts.failed} failed
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    `subcaravan-report-${job.id.slice(0, 8)}.csv`,
                    exportJobReportCsv(job),
                    'text/csv;charset=utf-8',
                  )
                }
                className="sc-btn sc-btn-hover px-2.5 py-1 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3" strokeWidth={1.75} />
                Export Report
              </button>

              {retryable > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await sendCommand({ type: 'RETRY_FAILED', jobId: job.id });
                    await onRefreshState();
                    onSwitchToMigrate();
                  }}
                  className="sc-btn sc-btn-hover px-2.5 py-1 sc-inner bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
                  Retry Failed ({retryable})
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
