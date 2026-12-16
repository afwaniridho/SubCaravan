import {
  Archive,
  ArrowLeftRight,
  Clock3,
  Maximize2,
  RefreshCw,
  Settings,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  accountTitle,
  formatError,
  formatNumber,
  formatProgress,
  nameInitial,
  t,
} from '../lib/i18n';
import { getJobCounts } from '../lib/jobEngine';
import { sendCommand } from '../lib/runtime';
import {
  getActiveJob,
  getDailyStats,
  getJobHistory,
  getSnapshots,
  STORAGE_KEYS,
} from '../lib/storage';
import type {
  AccountIdentity,
  DailyStats,
  ErrorDetail,
  Snapshot,
  TransferJob,
  UserSettings,
} from '../lib/types';
import { HistoryView } from './HistoryView';
import { MigrateView } from './MigrateView';
import { SettingsView } from './SettingsView';
import { SnapshotsView } from './SnapshotsView';

export type MainTab = 'migrate' | 'snapshots' | 'history' | 'settings';

interface AppShellProps {
  settings: UserSettings;
  layout: 'sidepanel' | 'workspace';
}

export function AppShell({ layout, settings }: AppShellProps) {
  const [tab, setTab] = useState<MainTab>('migrate');
  const [detectedAccount, setAccount] = useState<AccountIdentity | null>(null);
  const [accountError, setAccountError] = useState<ErrorDetail | null>(null);
  const [detectingAccount, setDetectingAccount] = useState(false);

  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [activeJob, setActiveJob] = useState<TransferJob | null>(null);
  const [history, setHistory] = useState<TransferJob[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats>({
    date: '',
    subscribeCount: 0,
    unsubscribeCount: 0,
  });

  const [loadedSnapshotForMigrate, setLoadedSnapshotForMigrate] = useState<Snapshot | null>(null);

  const refreshState = useCallback(async () => {
    const [snaps, job, hist, stats] = await Promise.all([
      getSnapshots(),
      getActiveJob(),
      getJobHistory(),
      getDailyStats(),
    ]);
    setSnapshots(snaps);
    setActiveJob(job);
    setHistory(hist);
    setDailyStats(stats);
  }, []);

  const detectActiveAccount = useCallback(async () => {
    setDetectingAccount(true);
    setAccountError(null);
    const res = await sendCommand<AccountIdentity>({ type: 'DETECT_ACCOUNT' });
    if (res.ok) {
      setAccount(res.data);
    } else {
      setAccount(null);
      setAccountError(res);
    }
    setDetectingAccount(false);
  }, []);

  useEffect(() => {
    void detectActiveAccount();
    void refreshState();

    const onStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== 'local') return;
      if (
        changes[STORAGE_KEYS.snapshots] ||
        changes[STORAGE_KEYS.activeJob] ||
        changes[STORAGE_KEYS.history] ||
        changes[STORAGE_KEYS.dailyStats]
      ) {
        void refreshState();
      }
    };

    chrome.storage.onChanged.addListener(onStorageChange);
    return () => {
      chrome.storage.onChanged.removeListener(onStorageChange);
    };
  }, [detectActiveAccount, refreshState]);

  const account = detectedAccount
    ? { ...detectedAccount, title: accountTitle(detectedAccount.title) }
    : null;
  const activeCounts = activeJob ? getJobCounts(activeJob) : null;
  const isJobLive = activeJob?.status === 'running' || activeJob?.status === 'rate_limited';

  return (
    <div className="min-h-full flex flex-col bg-[var(--sc-bg)] text-[var(--sc-text)]">
      <header className="sticky top-0 z-20 backdrop-blur-xl bg-[var(--sc-bg)]/90 border-b border-[var(--sc-border)]">
        <div
          className={`mx-auto w-full px-3.5 pt-3 pb-2.5 space-y-2.5 ${
            layout === 'workspace' ? 'max-w-5xl' : 'max-w-xl'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/icons/icon-48.png"
                alt={t('appShortName')}
                className="w-7 h-7 rounded-[8px] avatar-ring shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-semibold tracking-tight shrink-0">
                    {t('appShortName')}
                  </span>
                  <span
                    title={t('local')}
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)]"
                  >
                    <ShieldCheck className="w-3 h-3 text-[var(--sc-success)]" strokeWidth={1.75} />
                    <span className="max-[340px]:sr-only">{t('local')}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void detectActiveAccount()}
                disabled={detectingAccount}
                title={t('refreshAccount')}
                aria-label={t('refreshAccount')}
                className="sc-btn sc-btn-hover p-1.5 rounded-[9px] bg-[var(--sc-surface)] border border-[var(--sc-border)] text-[var(--sc-muted)] hover:text-[var(--sc-text)] cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${detectingAccount ? 'animate-spin' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
              {layout === 'sidepanel' && (
                <button
                  type="button"
                  onClick={() => void sendCommand({ type: 'OPEN_WORKSPACE' })}
                  title={t('openWorkspaceTab')}
                  aria-label={t('openWorkspaceTab')}
                  className="sc-btn sc-btn-hover inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[9px] max-w-[42vw] bg-[var(--sc-surface)] border border-[var(--sc-border)] text-[12px] font-medium text-[var(--sc-text)] cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[var(--sc-muted)]" strokeWidth={1.75} />
                  <span className="hidden min-[460px]:inline">{t('workspace')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-[11px] bg-[var(--sc-surface)] border border-[var(--sc-border)]">
            {account ? (
              <div className="flex items-center gap-2 min-w-0">
                {account.avatarUrl ? (
                  <img
                    src={account.avatarUrl}
                    alt={account.title}
                    className="w-6 h-6 rounded-full object-cover avatar-ring shrink-0"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] flex items-center justify-center text-[11px] font-semibold shrink-0">
                    {nameInitial(account.title)}
                  </div>
                )}
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12.5px] font-medium truncate">
                      <bdi dir={account.title.startsWith('@') ? 'ltr' : 'auto'}>
                        {account.title}
                      </bdi>
                    </span>
                    {account.isBrandAccount && (
                      <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] shrink-0">
                        {t('brand')}
                      </span>
                    )}
                  </div>
                  {account.handle && (
                    <div className="text-[11px] text-[var(--sc-muted)] truncate">
                      <bdi dir="ltr">{account.handle}</bdi>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 w-full min-w-0">
                <span className="text-[12px] text-[var(--sc-muted)]">
                  {detectingAccount
                    ? t('detectingAccount')
                    : accountError
                      ? formatError(accountError)
                      : t('connectAccount')}
                </span>
                <button
                  type="button"
                  onClick={() => void sendCommand({ type: 'OPEN_YOUTUBE' })}
                  className="sc-btn sc-btn-hover inline-flex items-center gap-1 px-2 py-1 rounded-[7px] max-w-[46%] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] text-[11.5px] font-medium shrink-0 cursor-pointer"
                >
                  <Youtube className="w-3.5 h-3.5" strokeWidth={1.75} />
                  {t('openYouTube')}
                </button>
              </div>
            )}

            {isJobLive && activeCounts && (
              <button
                type="button"
                onClick={() => setTab('migrate')}
                className="sc-btn inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] text-[11px] font-semibold tabular-nums shrink-0 cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--sc-accent)]" />
                {activeJob.status === 'rate_limited' ? (
                  t('pausedLimit')
                ) : (
                  <bdi dir="ltr">{formatProgress(activeCounts.processed, activeCounts.total)}</bdi>
                )}
              </button>
            )}
          </div>

          <nav
            aria-label={t('navigation')}
            className="flex gap-1 p-1 rounded-[11px] bg-[var(--sc-surface-subtle)]"
          >
            {(
              [
                { id: 'migrate', label: t('migrate'), icon: ArrowLeftRight },
                { id: 'snapshots', label: t('snapshots'), icon: Archive, count: snapshots.length },
                { id: 'history', label: t('history'), icon: Clock3, count: history.length },
                { id: 'settings', label: t('settings'), icon: Settings },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`sc-btn flex-auto sm:flex-1 min-w-0 flex flex-wrap items-center justify-center gap-1 py-1.5 px-0.5 sm:px-2 rounded-[8px] text-[12px] font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[var(--sc-surface)] text-[var(--sc-text)] shadow-xs'
                      : 'text-[var(--sc-muted)] hover:text-[var(--sc-text)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:block" strokeWidth={1.75} />
                  <span className="hyphens-auto">{item.label}</span>
                  {'count' in item && item.count > 0 && (
                    <span className="text-[10.5px] text-[var(--sc-muted)] tabular-nums shrink-0">
                      {formatNumber(item.count)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main
        className={`flex-1 mx-auto w-full px-3.5 py-3.5 ${
          layout === 'workspace' ? 'max-w-5xl' : 'max-w-xl'
        }`}
      >
        {tab === 'migrate' && (
          <MigrateView
            layout={layout}
            account={account}
            snapshots={snapshots}
            activeJob={activeJob}
            settings={settings}
            dailyStats={dailyStats}
            externalSnapshot={loadedSnapshotForMigrate}
            onConsumeExternalSnapshot={() => setLoadedSnapshotForMigrate(null)}
            onRefreshAccount={detectActiveAccount}
            onRefreshState={refreshState}
          />
        )}
        {tab === 'snapshots' && (
          <SnapshotsView
            snapshots={snapshots}
            onLoadInMigrate={(snap) => {
              setLoadedSnapshotForMigrate(snap);
              setTab('migrate');
            }}
            onRefreshState={refreshState}
          />
        )}
        {tab === 'history' && (
          <HistoryView
            history={history}
            onSwitchToMigrate={() => setTab('migrate')}
            onRefreshState={refreshState}
          />
        )}
        {tab === 'settings' && <SettingsView settings={settings} onRefreshState={refreshState} />}
      </main>
    </div>
  );
}
