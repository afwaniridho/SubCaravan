import { AlertTriangle, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { channelKey, computeChannelDiff, type DiffResult } from '../lib/diff';
import {
  bridgeError,
  channelCount,
  formatNumber,
  formatSnapshotName,
  getLocale,
  isolate,
  t,
} from '../lib/i18n';
import { ImportError, importFromFile, importFromText } from '../lib/importExport';
import { sendCommand } from '../lib/runtime';
import {
  buildPacingConfig,
  createSnapshotObject,
  saveSnapshot,
  setActiveJob,
} from '../lib/storage';
import type {
  AccountIdentity,
  BellSyncMode,
  CaptureProgressEvent,
  ChannelRecord,
  DailyStats,
  ErrorDetail,
  JobAction,
  PacingPreset,
  Snapshot,
  TransferJob,
  UserSettings,
} from '../lib/types';
import { ConfirmDialog } from './ConfirmDialog';
import { CaptureStep } from './migrate/CaptureStep';
import { type CurateFilterMode, CurateStep } from './migrate/CurateStep';
import { ReportStep } from './migrate/ReportStep';
import { RunStep } from './migrate/RunStep';

interface MigrateViewProps {
  layout: 'sidepanel' | 'workspace';
  account: AccountIdentity | null;
  snapshots: Snapshot[];
  activeJob: TransferJob | null;
  settings: UserSettings;
  dailyStats: DailyStats;
  externalSnapshot: Snapshot | null;
  onConsumeExternalSnapshot: () => void;
  onRefreshAccount: () => Promise<void>;
  onRefreshState: () => Promise<void>;
}

type Step = 1 | 2 | 3 | 4;

type BannerInfo =
  | { key: 'fallbackCapture' }
  | { key: 'importSuccess'; count: number; filename: string }
  | { key: 'compareResult'; account?: string; added: number; existing: number };

function formatBanner(info: BannerInfo): string {
  switch (info.key) {
    case 'fallbackCapture':
      return t('fallbackCapture');
    case 'importSuccess':
      return t('importSuccess', channelCount(info.count), isolate(info.filename));
    case 'compareResult':
      return t(
        'compareResult',
        isolate(info.account ?? t('activeAccount')),
        t('diffSummary', info.added, info.existing),
      );
  }
}

export function MigrateView({
  layout,
  account,
  snapshots,
  activeJob,
  settings,
  dailyStats,
  externalSnapshot,
  onConsumeExternalSnapshot,
  onRefreshAccount,
  onRefreshState,
}: MigrateViewProps) {
  const [step, setStep] = useState<Step>(1);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [channels, setChannels] = useState<ChannelRecord[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);
  const [comparingDiff, setComparingDiff] = useState(false);

  const [capturing, setCapturing] = useState(false);
  const [captureProgress, setCaptureProgress] = useState<{ count: number; page: number } | null>(
    null,
  );
  const [importingFile, setImportingFile] = useState(false);
  const [bannerError, setBannerError] = useState<ErrorDetail | null>(null);
  const [bannerInfo, setBannerInfo] = useState<BannerInfo | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<CurateFilterMode>('all');

  const [action, setAction] = useState<JobAction>('subscribe');
  const [pacingPreset, setPacingPreset] = useState<PacingPreset>(settings.defaultPacing);
  const [bellSync, setBellSync] = useState<BellSyncMode>(settings.defaultBellSync);
  const [confirmUnsubOpen, setConfirmUnsubOpen] = useState(false);
  const [startingJob, setStartingJob] = useState(false);

  useEffect(() => {
    setPacingPreset(settings.defaultPacing);
    setBellSync(settings.defaultBellSync);
  }, [settings.defaultBellSync, settings.defaultPacing]);

  const loadSnapshot = useCallback((snapshot: Snapshot) => {
    setChannels(snapshot.channels);
    setSelectedKeys(new Set(snapshot.channels.map((c) => channelKey(c))));
    setSourceLabel(formatSnapshotName(snapshot));
    setDiffResult(null);
    setSearchQuery('');
    setFilterMode('all');
    setBannerError(null);
    setBannerInfo(null);
    setStep(2);
  }, []);

  useEffect(() => {
    if (!externalSnapshot) return;
    loadSnapshot(externalSnapshot);
    onConsumeExternalSnapshot();
  }, [externalSnapshot, loadSnapshot, onConsumeExternalSnapshot]);

  useEffect(() => {
    if (!activeJob) return;
    if (
      activeJob.status === 'running' ||
      activeJob.status === 'paused' ||
      activeJob.status === 'rate_limited'
    ) {
      setStep(3);
    } else if (activeJob.status === 'completed' || activeJob.status === 'cancelled') {
      setStep(4);
    }
  }, [activeJob]);

  useEffect(() => {
    const onMessage = (msg: unknown) => {
      const m = msg as CaptureProgressEvent | undefined;
      if (m?.type === 'CAPTURE_PROGRESS') {
        setCaptureProgress({ count: m.count, page: m.page });
      }
    };
    chrome.runtime.onMessage.addListener(onMessage);
    return () => chrome.runtime.onMessage.removeListener(onMessage);
  }, []);

  async function handleCaptureSource() {
    setCapturing(true);
    setCaptureProgress(null);
    setBannerError(null);
    setBannerInfo(null);

    const res = await sendCommand<{
      snapshot: Snapshot;
      account: AccountIdentity | null;
      usedFallback: boolean;
    }>({ type: 'CAPTURE_SUBSCRIPTIONS' });

    setCapturing(false);
    setCaptureProgress(null);

    if (!res.ok) {
      setBannerError(res);
      return;
    }

    await onRefreshAccount();
    await onRefreshState();
    loadSnapshot(res.data.snapshot);
    if (res.data.usedFallback) {
      setBannerInfo({ key: 'fallbackCapture' });
    }
  }

  async function handleImportFile(file: File | undefined) {
    if (!file) return;
    setImportingFile(true);
    setBannerError(null);
    setBannerInfo(null);

    try {
      const imported = await importFromFile(file);
      const snap = createSnapshotObject({
        name: file.name.replace(/\.(zip|csv|json|opml|xml)$/i, ''),
        source: imported.source,
        channels: imported.channels,
      });
      await saveSnapshot(snap);
      await onRefreshState();
      loadSnapshot(snap);
      setBannerInfo({ key: 'importSuccess', count: imported.channels.length, filename: file.name });
    } catch (err) {
      setBannerError({ errorKey: err instanceof ImportError ? err.errorKey : 'errParseFile' });
    } finally {
      setImportingFile(false);
    }
  }

  async function handlePasteImport(rawText: string): Promise<boolean> {
    setBannerError(null);
    const parsed = importFromText(rawText);
    if (parsed.length === 0) {
      setBannerError({ errorKey: 'errPaste' });
      return false;
    }
    const snap = createSnapshotObject({
      name: t('pastedList', parsed.length),
      source: 'manual',
      channels: parsed,
    });
    await saveSnapshot(snap);
    await onRefreshState();
    loadSnapshot(snap);
    return true;
  }

  async function handleCompareWithActiveAccount() {
    setComparingDiff(true);
    setBannerError(null);
    setBannerInfo(null);

    const res = await sendCommand<{
      snapshot: Snapshot;
      account: AccountIdentity | null;
    }>({
      type: 'CAPTURE_SUBSCRIPTIONS',
      saveSnapshotName: account ? `${t('targetCompare')} · ${account.title}` : t('targetCompare'),
    });

    setComparingDiff(false);
    if (!res.ok) {
      setBannerError(res);
      return;
    }

    const diff = computeChannelDiff(channels, res.data.snapshot.channels);
    setDiffResult(diff);

    if (action === 'subscribe') {
      setSelectedKeys(new Set(diff.toAdd.map((c) => channelKey(c))));
      setFilterMode('new');
    } else {
      setSelectedKeys(new Set(diff.alreadySubscribed.map((c) => channelKey(c))));
      setFilterMode('existing');
    }

    await onRefreshState();
    setBannerInfo({
      key: 'compareResult',
      account: res.data.account?.titleIsFallback ? undefined : res.data.account?.title,
      added: diff.toAdd.length,
      existing: diff.alreadySubscribed.length,
    });
  }

  const existingKeySet = useMemo(() => {
    if (!diffResult) return new Set<string>();
    return new Set(diffResult.alreadySubscribed.map((c) => channelKey(c)));
  }, [diffResult]);

  const locale = getLocale();
  const filteredChannels = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase(locale);
    return channels.filter((ch) => {
      const k = channelKey(ch);
      if (filterMode === 'selected' && !selectedKeys.has(k)) return false;
      if (filterMode === 'new' && diffResult && existingKeySet.has(k)) return false;
      if (filterMode === 'existing' && diffResult && !existingKeySet.has(k)) return false;

      if (!q) return true;
      return (
        ch.title.toLocaleLowerCase(locale).includes(q) ||
        (ch.handle?.toLocaleLowerCase(locale).includes(q) ?? false) ||
        ch.channelId.toLocaleLowerCase(locale).includes(q)
      );
    });
  }, [channels, diffResult, existingKeySet, filterMode, searchQuery, selectedKeys, locale]);

  const selectedChannels = useMemo(
    () => channels.filter((c) => selectedKeys.has(channelKey(c))),
    [channels, selectedKeys],
  );

  function toggleChannel(key: string) {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function selectAllFiltered() {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      for (const ch of filteredChannels) next.add(channelKey(ch));
      return next;
    });
  }

  function clearFilteredSelection() {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      for (const ch of filteredChannels) next.delete(channelKey(ch));
      return next;
    });
  }

  async function launchTransferJob() {
    if (selectedChannels.length === 0) return;
    setStartingJob(true);
    setBannerError(null);

    const pacing = buildPacingConfig(settings, pacingPreset);
    const res = await sendCommand<TransferJob>({
      type: 'START_JOB',
      payload: {
        action,
        channels: selectedChannels,
        bellSync: action === 'subscribe' ? bellSync : 'keep-default',
        pacing,
        targetAccountTitle: account?.title,
      },
    });

    setStartingJob(false);
    if (!res.ok) {
      setBannerError(res);
      return;
    }
    await onRefreshState();
    setStep(3);
  }

  const activeJobIsRunning =
    activeJob?.status === 'running' ||
    activeJob?.status === 'paused' ||
    activeJob?.status === 'rate_limited';

  const activeJobIsDone = activeJob?.status === 'completed' || activeJob?.status === 'cancelled';

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 1, label: t('capture') },
            { id: 2, label: t('curate') },
            { id: 3, label: t('run') },
            { id: 4, label: t('report') },
          ] as const
        ).map((s) => {
          const isCurrent = step === s.id;
          const canJump =
            s.id === 1 ||
            (s.id === 2 && channels.length > 0) ||
            (s.id === 3 && (channels.length > 0 || activeJobIsRunning)) ||
            (s.id === 4 && activeJobIsDone);
          return (
            <button
              key={s.id}
              type="button"
              disabled={!canJump}
              onClick={() => canJump && setStep(s.id)}
              className={`sc-btn flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-1.5 px-0.5 sm:px-2 hyphens-auto rounded-[10px] text-[12px] font-medium border cursor-pointer disabled:opacity-45 disabled:cursor-default ${
                isCurrent
                  ? 'bg-[var(--sc-surface)] border-[var(--sc-accent)]/40 text-[var(--sc-text)] shadow-xs'
                  : 'bg-transparent border-transparent text-[var(--sc-muted)]'
              }`}
            >
              <span
                className={`w-4 h-4 shrink-0 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums ${
                  isCurrent
                    ? 'bg-[var(--sc-accent)] text-white'
                    : 'bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)]'
                }`}
              >
                {formatNumber(s.id)}
              </span>
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {bannerError && (
        <div
          role="alert"
          className="flex items-start gap-2 p-3 sc-inner bg-[#D91B42]/10 border border-[#D91B42]/25 text-[12.5px] text-[var(--sc-text)]"
        >
          <AlertTriangle className="w-4 h-4 text-[#D91B42] shrink-0 mt-0.5" strokeWidth={1.75} />
          <span className="leading-snug">{bridgeError(bannerError)}</span>
        </div>
      )}

      {bannerInfo && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 p-3 sc-inner bg-[var(--sc-surface)] border border-[var(--sc-border)] text-[12.5px] text-[var(--sc-text)]"
        >
          <Sparkles
            className="w-4 h-4 text-[var(--sc-accent)] shrink-0 mt-0.5"
            strokeWidth={1.75}
          />
          <span className="leading-snug">{formatBanner(bannerInfo)}</span>
        </div>
      )}

      {step === 1 && (
        <CaptureStep
          layout={layout}
          account={account}
          snapshots={snapshots}
          capturing={capturing}
          captureProgress={captureProgress}
          importingFile={importingFile}
          onCaptureAccount={() => void handleCaptureSource()}
          onImportFile={handleImportFile}
          onImportPaste={handlePasteImport}
          onLoadSnapshot={loadSnapshot}
        />
      )}

      {step === 2 && (
        <CurateStep
          layout={layout}
          sourceLabel={sourceLabel}
          channels={channels}
          filteredChannels={filteredChannels}
          selectedKeys={selectedKeys}
          selectedCount={selectedChannels.length}
          diffResult={diffResult}
          existingKeySet={existingKeySet}
          comparingDiff={comparingDiff}
          searchQuery={searchQuery}
          filterMode={filterMode}
          onSearchChange={setSearchQuery}
          onFilterModeChange={setFilterMode}
          onCompareWithAccount={() => void handleCompareWithActiveAccount()}
          onToggleChannel={toggleChannel}
          onSelectAllFiltered={selectAllFiltered}
          onClearFiltered={clearFilteredSelection}
          onBack={() => setStep(1)}
          onContinue={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <RunStep
          account={account}
          selectedCount={selectedChannels.length}
          dailyStats={dailyStats}
          settings={settings}
          action={action}
          pacingPreset={pacingPreset}
          bellSync={bellSync}
          startingJob={startingJob}
          activeJob={activeJob}
          activeJobIsRunning={Boolean(activeJobIsRunning)}
          onActionChange={setAction}
          onPacingChange={setPacingPreset}
          onBellSyncChange={setBellSync}
          onBack={() => setStep(2)}
          onStart={() => {
            if (action === 'unsubscribe') {
              setConfirmUnsubOpen(true);
            } else {
              void launchTransferJob();
            }
          }}
          onPause={() => void sendCommand({ type: 'PAUSE_JOB' }).then(onRefreshState)}
          onResume={() => void sendCommand({ type: 'RESUME_JOB' }).then(onRefreshState)}
          onCancel={() => void sendCommand({ type: 'CANCEL_JOB' }).then(onRefreshState)}
        />
      )}

      {step === 4 && activeJob && (
        <ReportStep
          activeJob={activeJob}
          onNewTransfer={async () => {
            await setActiveJob(null);
            await onRefreshState();
            setStep(1);
          }}
          onRetryFailed={() =>
            void sendCommand({ type: 'RETRY_FAILED', jobId: activeJob.id }).then(onRefreshState)
          }
        />
      )}

      <ConfirmDialog
        open={confirmUnsubOpen}
        destructive
        title={t('confirmUnsubscribe', channelCount(selectedChannels.length))}
        description={t('backupNotice')}
        confirmLabel={t('startUnsubscribe', selectedChannels.length)}
        onCancel={() => setConfirmUnsubOpen(false)}
        onConfirm={() => {
          setConfirmUnsubOpen(false);
          void launchTransferJob();
        }}
      />
    </div>
  );
}
