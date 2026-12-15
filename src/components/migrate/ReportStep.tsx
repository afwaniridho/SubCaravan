import { Check, CheckCircle2, Download, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { channelKey } from '../../lib/diff';
import { formatResults, t } from '../../lib/i18n';
import { exportJobReportCsv, triggerDownload } from '../../lib/importExport';
import { getJobCounts } from '../../lib/jobEngine';
import {
  DEFAULT_RATING_PROMPT_STATE,
  dismissRatingPrompt,
  getRatingPromptState,
  shouldShowRatingPrompt,
} from '../../lib/storage';
import type { RatingPromptState, TransferJob } from '../../lib/types';
import { RatingBanner } from '../RatingBanner';

type ReportFilter = 'all' | 'failed' | 'success' | 'skipped';

interface ReportStepProps {
  activeJob: TransferJob;
  onNewTransfer: () => void;
  onRetryFailed: () => void;
}

export function ReportStep({ activeJob, onNewTransfer, onRetryFailed }: ReportStepProps) {
  const [reportFilter, setReportFilter] = useState<ReportFilter>('all');
  const [ratingState, setRatingState] = useState<RatingPromptState>(DEFAULT_RATING_PROMPT_STATE);
  const jobCounts = getJobCounts(activeJob);

  useEffect(() => {
    void getRatingPromptState().then(setRatingState);
  }, []);

  const showRatingBanner =
    activeJob.status === 'completed' && shouldShowRatingPrompt(ratingState, jobCounts.succeeded);

  const filteredReportItems = useMemo(() => {
    return activeJob.items.filter((item) => {
      if (reportFilter === 'all') return true;
      if (reportFilter === 'failed') {
        return item.status === 'failed' || item.status === 'rate_limited';
      }
      return item.status === reportFilter;
    });
  }, [activeJob, reportFilter]);

  return (
    <div className="space-y-3">
      <section className="sc-card overflow-hidden">
        <div className="p-4 border-b border-[var(--sc-border)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[var(--sc-success)]" strokeWidth={1.75} />
              <div>
                <h2 className="text-[14px] font-semibold">
                  {activeJob.status === 'cancelled' ? t('stopped') : t('complete')}
                </h2>
                <p className="text-[11.5px] text-[var(--sc-muted)] tabular-nums">
                  {formatResults(jobCounts)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  `subcaravan-report-${activeJob.id.slice(0, 8)}.csv`,
                  exportJobReportCsv(activeJob),
                  'text/csv;charset=utf-8',
                )
              }
              className="sc-btn sc-btn-hover px-2.5 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
              {t('exportCsv')}
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: t('allCount', jobCounts.total) },
                { id: 'failed', label: t('failedCount', jobCounts.failed + jobCounts.rateLimited) },
                { id: 'success', label: t('succeededCount', jobCounts.succeeded) },
                { id: 'skipped', label: t('skippedCount', jobCounts.skipped) },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReportFilter(f.id)}
                className={`sc-btn px-2.5 py-1 rounded-full text-[11.5px] font-medium tabular-nums cursor-pointer ${
                  reportFilter === f.id
                    ? 'bg-[var(--sc-text)] text-[var(--sc-bg)]'
                    : 'bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sc-scroll max-h-[260px] overflow-y-auto divide-y divide-[var(--sc-border)]/70">
          {filteredReportItems.map((item) => (
            <div
              key={channelKey(item.channel)}
              className="px-4 py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium truncate">
                  <bdi dir={item.channel.title.startsWith('@') ? 'ltr' : 'auto'}>
                    {item.channel.title}
                  </bdi>
                </div>
                <div className="text-[11px] text-[var(--sc-muted)]">
                  {item.errorMessage ?? (
                    <bdi dir="ltr">{item.channel.handle || item.channel.channelId}</bdi>
                  )}
                </div>
              </div>
              {item.status === 'success' ? (
                <Check
                  aria-label={t('succeeded')}
                  className="w-4 h-4 text-[var(--sc-success)] shrink-0"
                  strokeWidth={2}
                />
              ) : item.status === 'skipped' ? (
                <span className="text-[11px] text-[var(--sc-muted)] shrink-0">{t('skipped')}</span>
              ) : (
                <XCircle
                  aria-label={t('failed')}
                  className="w-4 h-4 text-[#D91B42] shrink-0"
                  strokeWidth={1.75}
                />
              )}
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-[var(--sc-border)] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onNewTransfer}
            className="sc-btn sc-btn-hover px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] text-[12.5px] font-medium cursor-pointer"
          >
            {t('newTransfer')}
          </button>

          {jobCounts.failed + jobCounts.rateLimited > 0 && (
            <button
              type="button"
              onClick={onRetryFailed}
              className="sc-btn sc-btn-hover px-4 py-2 sc-inner bg-[var(--sc-accent)] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              {t('retryFailed', jobCounts.failed + jobCounts.rateLimited)}
            </button>
          )}
        </div>
      </section>

      {showRatingBanner && (
        <RatingBanner
          onRate={() => void dismissRatingPrompt(true).then(setRatingState)}
          onDismiss={() => void dismissRatingPrompt(false).then(setRatingState)}
        />
      )}
    </div>
  );
}
