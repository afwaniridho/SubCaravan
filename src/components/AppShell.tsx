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
import { getJobCounts } from '../lib/jobEngine';
import { sendCommand } from '../lib/runtime';
import {
  DEFAULT_SETTINGS,
  getActiveJob,
  getDailyStats,
  getJobHistory,
  getSettings,
  getSnapshots,
  STORAGE_KEYS,
} from '../lib/storage';
import { applyThemePreference } from '../lib/theme';
import type {
  AccountIdentity,
  DailyStats,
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
  layout: 'sidepanel' | 'workspace';
}

export function AppShell({ layout }: AppShellProps) {
  const [tab, setTab] = useState<MainTab>('migrate');
  const [account, setAccount] = useState<AccountIdentity | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [detectingAccount, setDetectingAccount] = useState(false);

  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [activeJob, setActiveJob] = useState<TransferJob | null>(null);
  const [history, setHistory] = useState<TransferJob[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [dailyStats, setDailyStats] = useState<DailyStats>({
    date: '',
    subscribeCount: 0,
    unsubscribeCount: 0,
  });

  const [loadedSnapshotForMigrate, setLoadedSnapshotForMigrate] = useState<Snapshot | null>(null);

  const refreshState = useCallback(async () => {
    const [snaps, job, hist, cfg, stats] = await Promise.all([
      getSnapshots(),
      getActiveJob(),
      getJobHistory(),
      getSettings(),
      getDailyStats(),
    ]);
    setSnapshots(snaps);
    setActiveJob(job);
    setHistory(hist);
    setSettings(cfg);
    setDailyStats(stats);
    applyThemePreference(cfg.theme);
  }, []);

  const detectActiveAccount = useCallback(async () => {
    setDetectingAccount(true);
    setAccountError(null);
    const res = await sendCommand<AccountIdentity>({ type: 'DETECT_ACCOUNT' });
    if (res.ok) {
      setAccount(res.data);
    } else {
      setAccount(null);
      setAccountError(res.error);
    }
    setDetectingAccount(false);
  }, []);

  useEffect(() => {
    void refreshState();
    void detectActiveAccount();

    const onStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== 'local') return;
      if (
        changes[STORAGE_KEYS.snapshots] ||
        changes[STORAGE_KEYS.activeJob] ||
        changes[STORAGE_KEYS.history] ||
        changes[STORAGE_KEYS.settings] ||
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
                alt="SubCaravan"
                className="w-7 h-7 rounded-[8px] avatar-ring shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-semibold tracking-tight truncate">
                    SubCaravan
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)]">
                    <ShieldCheck className="w-3 h-3 text-[var(--sc-success)]" strokeWidth={1.75} />
                    Local
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void detectActiveAccount()}
                disabled={detectingAccount}
                title="Refresh active YouTube account"
                aria-label="Refresh active YouTube account"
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
                  title="Open full workspace tab"
                  className="sc-btn sc-btn-hover inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[9px] bg-[var(--sc-surface)] border border-[var(--sc-border)] text-[12px] font-medium text-[var(--sc-text)] cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[var(--sc-muted)]" strokeWidth={1.75} />
                  <span>Workspace</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[11px] bg-[var(--sc-surface)] border border-[var(--sc-border)]">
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
                    {account.title.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12.5px] font-medium truncate">{account.title}</span>
                    {account.isBrandAccount && (
                      <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded-full bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] shrink-0">
                        Brand
                      </span>
                    )}
                  </div>
                  {account.handle && (
                    <div className="text-[11px] text-[var(--sc-muted)] truncate">
                      {account.handle}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 w-full min-w-0">
                <span className="text-[12px] text-[var(--sc-muted)] truncate">
                  {detectingAccount
                    ? 'Detecting YouTube account…'
                    : (accountError ?? 'Open YouTube to connect active channel')}
                </span>
                <button
                  type="button"
                  onClick={() => void sendCommand({ type: 'OPEN_YOUTUBE' })}
                  className="sc-btn sc-btn-hover inline-flex items-center gap-1 px-2 py-1 rounded-[7px] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)] text-[11.5px] font-medium shrink-0 cursor-pointer"
                >
                  <Youtube className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Open YouTube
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
                {activeJob.status === 'rate_limited'
                  ? 'Paused (Limit)'
                  : `${activeCounts.processed}/${activeCounts.total}`}
              </button>
            )}
          </div>

          <nav
            aria-label="Primary sections"
            className="flex items-center gap-1 p-1 rounded-[11px] bg-[var(--sc-surface-subtle)]"
          >
            {(
              [
                { id: 'migrate', label: 'Migrate', icon: ArrowLeftRight },
                { id: 'snapshots', label: 'Snapshots', icon: Archive, count: snapshots.length },
                { id: 'history', label: 'History', icon: Clock3, count: history.length },
                { id: 'settings', label: 'Settings', icon: Settings },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`sc-btn flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-[8px] text-[12px] font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[var(--sc-surface)] text-[var(--sc-text)] shadow-xs'
                      : 'text-[var(--sc-muted)] hover:text-[var(--sc-text)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:block" strokeWidth={1.75} />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {'count' in item && item.count > 0 && (
                    <span className="text-[10.5px] text-[var(--sc-muted)] tabular-nums shrink-0">
                      {item.count}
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
