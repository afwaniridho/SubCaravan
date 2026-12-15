import { Archive, ArrowUpRight, Download, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { channelCount, getLocale, isolate, snapshotSources, t } from '../lib/i18n';
import { exportToCsv, exportToJson, exportToOpml, triggerDownload } from '../lib/importExport';
import { formatRelativeDate } from '../lib/runtime';
import {
  DEFAULT_RATING_PROMPT_STATE,
  deleteSnapshot,
  dismissRatingPrompt,
  getRatingPromptState,
  recordSuccessfulOutcome,
  shouldShowRatingPrompt,
} from '../lib/storage';
import type { RatingPromptState, Snapshot } from '../lib/types';
import { ConfirmDialog } from './ConfirmDialog';
import { RatingBanner } from './RatingBanner';

interface SnapshotsViewProps {
  snapshots: Snapshot[];
  onLoadInMigrate: (snapshot: Snapshot) => void;
  onRefreshState: () => Promise<void>;
}

export function SnapshotsView({ snapshots, onLoadInMigrate, onRefreshState }: SnapshotsViewProps) {
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Snapshot | null>(null);
  const [ratingState, setRatingState] = useState<RatingPromptState>(DEFAULT_RATING_PROMPT_STATE);

  useEffect(() => {
    void getRatingPromptState().then(setRatingState);
  }, []);

  const handleExportDownload = (filename: string, content: string, mime: string) => {
    triggerDownload(filename, content, mime);
    void recordSuccessfulOutcome(1).then(setRatingState);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(getLocale());
    if (!q) return snapshots;
    return snapshots.filter(
      (s) =>
        s.name.toLocaleLowerCase(getLocale()).includes(q) ||
        (s.accountName?.toLocaleLowerCase(getLocale()).includes(q) ?? false) ||
        t(snapshotSources[s.source]).toLocaleLowerCase(getLocale()).includes(q) ||
        s.source.toLocaleLowerCase(getLocale()).includes(q),
    );
  }, [query, snapshots]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          className="w-3.5 h-3.5 text-[var(--sc-muted)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.75}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchSnapshots')}
          aria-label={t('searchSnapshots')}
          className="w-full ps-8.5 pe-3 py-2 sc-inner bg-[var(--sc-surface)] border border-[var(--sc-border)] text-[12.5px] focus:outline-none focus:border-[var(--sc-accent)]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="sc-card p-6 text-center space-y-2">
          <Archive className="w-6 h-6 text-[var(--sc-muted)] mx-auto" strokeWidth={1.5} />
          <div className="text-[13.5px] font-semibold">{t('noSnapshots')}</div>
          <p className="text-[12px] text-[var(--sc-muted)] leading-relaxed">
            {t('snapshotsHelp', t('migrate'))}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((snap) => {
            const slug =
              snap.name
                .toLowerCase()
                .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
                .slice(0, 32) || 'snapshot';
            return (
              <article key={snap.id} className="sc-card p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] font-semibold truncate">
                      <bdi>{snap.name}</bdi>
                    </h3>
                    <p className="text-[11.5px] text-[var(--sc-muted)] tabular-nums">
                      {channelCount(snap.channels.length)} · {t(snapshotSources[snap.source])} ·{' '}
                      {formatRelativeDate(snap.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(snap)}
                    aria-label={t('deleteNamed', isolate(snap.name))}
                    className="sc-btn p-1.5 sc-inner text-[var(--sc-muted)] hover:text-[#D91B42] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleExportDownload(
                          `${slug}.csv`,
                          exportToCsv(snap.channels),
                          'text/csv;charset=utf-8',
                        )
                      }
                      className="sc-btn sc-btn-hover px-2 py-1 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" strokeWidth={1.75} />
                      {t('formatCsv')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleExportDownload(
                          `${slug}.json`,
                          exportToJson(snap),
                          'application/json;charset=utf-8',
                        )
                      }
                      className="sc-btn sc-btn-hover px-2 py-1 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" strokeWidth={1.75} />
                      {t('formatJson')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleExportDownload(
                          `${slug}.opml`,
                          exportToOpml(snap.channels, snap.name),
                          'text/x-opml;charset=utf-8',
                        )
                      }
                      className="sc-btn sc-btn-hover px-2 py-1 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" strokeWidth={1.75} />
                      {t('formatOpml')}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onLoadInMigrate(snap)}
                    className="sc-btn sc-btn-hover px-2.5 py-1 sc-inner bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {t('load')}
                    <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" strokeWidth={1.75} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {shouldShowRatingPrompt(ratingState) && (
        <RatingBanner
          onRate={() => void dismissRatingPrompt(true).then(setRatingState)}
          onDismiss={() => void dismissRatingPrompt(false).then(setRatingState)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        destructive
        title={t('deleteSnapshotTitle')}
        description={t('deleteSnapshotBody', isolate(deleteTarget?.name ?? ''))}
        confirmLabel={t('deleteSnapshot')}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteSnapshot(deleteTarget.id);
            await onRefreshState();
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
