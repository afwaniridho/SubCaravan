import { useVirtualizer } from '@tanstack/react-virtual';
import { Bell, ChevronRight, GitCompare, Search } from 'lucide-react';
import { useRef } from 'react';
import { channelKey, type DiffResult } from '../../lib/diff';
import { bellLabels, nameInitial, t } from '../../lib/i18n';
import type { ChannelRecord } from '../../lib/types';

export type CurateFilterMode = 'all' | 'selected' | 'new' | 'existing';

interface CurateStepProps {
  layout: 'sidepanel' | 'workspace';
  sourceLabel: string;
  channels: ChannelRecord[];
  filteredChannels: ChannelRecord[];
  selectedKeys: Set<string>;
  selectedCount: number;
  diffResult: DiffResult | null;
  existingKeySet: Set<string>;
  comparingDiff: boolean;
  searchQuery: string;
  filterMode: CurateFilterMode;
  onSearchChange: (q: string) => void;
  onFilterModeChange: (mode: CurateFilterMode) => void;
  onCompareWithAccount: () => void;
  onToggleChannel: (key: string) => void;
  onSelectAllFiltered: () => void;
  onClearFiltered: () => void;
  onBack: () => void;
  onContinue: () => void;
}

export function CurateStep({
  layout,
  sourceLabel,
  channels,
  filteredChannels,
  selectedKeys,
  selectedCount,
  diffResult,
  existingKeySet,
  comparingDiff,
  searchQuery,
  filterMode,
  onSearchChange,
  onFilterModeChange,
  onCompareWithAccount,
  onToggleChannel,
  onSelectAllFiltered,
  onClearFiltered,
  onBack,
  onContinue,
}: CurateStepProps) {
  const listScrollRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: filteredChannels.length,
    getScrollElement: () => listScrollRef.current,
    estimateSize: () => 56,
    overscan: 8,
  });

  const filterTabs: Array<{ id: CurateFilterMode; label: string }> = [
    { id: 'all', label: t('allCount', channels.length) },
    { id: 'selected', label: t('selectedCount', selectedKeys.size) },
    ...(diffResult
      ? [
          { id: 'new' as CurateFilterMode, label: t('newCount', diffResult.toAdd.length) },
          {
            id: 'existing' as CurateFilterMode,
            label: t('subscribedCount', diffResult.alreadySubscribed.length),
          },
        ]
      : []),
  ];

  return (
    <section className="sc-card overflow-hidden flex flex-col">
      <div className="p-3.5 border-b border-[var(--sc-border)] space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold truncate">{sourceLabel}</h2>
            <p className="text-[12px] text-[var(--sc-muted)] tabular-nums">
              {t('selection', selectedKeys.size, channels.length)}
              {diffResult &&
                ` · ${t('diffSummary', diffResult.toAdd.length, diffResult.alreadySubscribed.length)}`}
            </p>
          </div>
          <button
            type="button"
            disabled={comparingDiff}
            onClick={onCompareWithAccount}
            className="sc-btn sc-btn-hover inline-flex items-center gap-1.5 px-2.5 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] text-[12px] font-medium cursor-pointer disabled:opacity-50"
          >
            <GitCompare className="w-3.5 h-3.5 text-[var(--sc-accent)]" strokeWidth={1.75} />
            {comparingDiff ? t('comparing') : t('compareAccount')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative basis-full min-[480px]:flex-1 min-w-0">
            <Search
              className="w-3.5 h-3.5 text-[var(--sc-muted)] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('searchChannels')}
              title={t('searchChannels')}
              aria-label={t('searchChannels')}
              className="w-full ps-8 pe-2.5 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px] focus:outline-none focus:border-[var(--sc-accent)]"
            />
          </div>
          <button
            type="button"
            onClick={onSelectAllFiltered}
            className="sc-btn max-[480px]:flex-1 px-2 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium cursor-pointer"
          >
            {t('selectAll')}
          </button>
          <button
            type="button"
            onClick={onClearFiltered}
            className="sc-btn max-[480px]:flex-1 px-2 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium cursor-pointer"
          >
            {t('selectNone')}
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {filterTabs.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onFilterModeChange(f.id)}
              className={`sc-btn px-2.5 py-1 rounded-full text-[11.5px] font-medium tabular-nums cursor-pointer ${
                filterMode === f.id
                  ? 'bg-[var(--sc-text)] text-[var(--sc-bg)]'
                  : 'bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={listScrollRef}
        className={`sc-scroll overflow-y-auto ${
          layout === 'workspace' ? 'h-[420px]' : 'h-[280px]'
        }`}
      >
        {filteredChannels.length === 0 ? (
          <div className="h-full flex items-center justify-center text-[12.5px] text-[var(--sc-muted)] p-6 text-center">
            {t('noMatches')}
          </div>
        ) : (
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              position: 'relative',
              width: '100%',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((vRow) => {
              const ch = filteredChannels[vRow.index]!;
              const key = channelKey(ch);
              const checked = selectedKeys.has(key);
              const isExisting = diffResult ? existingKeySet.has(key) : false;
              const bellLabel = ch.bell && ch.bell !== 'unknown' ? t(bellLabels[ch.bell]) : null;
              const bellTitle = bellLabel ? t('bellTitle', bellLabel) : undefined;

              return (
                <label
                  key={key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    insetInlineStart: 0,
                    width: '100%',
                    height: `${vRow.size}px`,
                    transform: `translateY(${vRow.start}px)`,
                  }}
                  className="flex items-center gap-2.5 px-3.5 border-b border-[var(--sc-border)]/70 hover:bg-[var(--sc-surface-subtle)]/50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleChannel(key)}
                    className="w-4 h-4 shrink-0"
                  />
                  {ch.avatarUrl ? (
                    <img
                      src={ch.avatarUrl}
                      alt=""
                      loading="lazy"
                      className="w-8 h-8 rounded-full object-cover avatar-ring shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)] flex items-center justify-center text-[12px] font-semibold shrink-0">
                      {nameInitial(ch.title)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="text-[12.5px] font-medium truncate">
                      <bdi dir={ch.title.startsWith('@') ? 'ltr' : 'auto'}>{ch.title}</bdi>
                    </div>
                    <div className="text-[11px] text-[var(--sc-muted)] truncate">
                      <bdi dir="ltr">{ch.handle ?? ch.channelId}</bdi>
                    </div>
                  </div>
                  {isExisting && (
                    <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)] max-w-[34%] text-center">
                      {t('subscribed')}
                    </span>
                  )}
                  {bellLabel && (
                    <span
                      title={bellTitle}
                      className="inline-flex items-center gap-0.5 text-[10.5px] text-[var(--sc-muted)] shrink-0"
                    >
                      <Bell aria-hidden="true" className="w-3 h-3" strokeWidth={1.75} />
                      <span className="sr-only">{bellTitle}</span>
                      <span aria-hidden="true" className="hidden sm:inline">
                        {bellLabel}
                      </span>
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-[var(--sc-border)] bg-[var(--sc-surface)] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="sc-btn sc-btn-hover px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] text-[12.5px] font-medium cursor-pointer"
        >
          {t('back')}
        </button>
        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onContinue}
          className="sc-btn sc-btn-hover px-4 py-2 sc-inner bg-[var(--sc-accent)] text-white text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
        >
          <span className="tabular-nums">{t('continueButton', selectedCount)}</span>
          <ChevronRight className="w-4 h-4 rtl:-scale-x-100" strokeWidth={1.75} />
        </button>
      </div>
    </section>
  );
}
