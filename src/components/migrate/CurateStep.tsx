import { useVirtualizer } from '@tanstack/react-virtual';
import { Bell, ChevronRight, GitCompare, Search } from 'lucide-react';
import { useRef } from 'react';
import { channelKey, type DiffResult } from '../../lib/diff';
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
    { id: 'all', label: `All (${channels.length})` },
    { id: 'selected', label: `Selected (${selectedKeys.size})` },
    ...(diffResult
      ? [
          { id: 'new' as CurateFilterMode, label: `New (${diffResult.toAdd.length})` },
          {
            id: 'existing' as CurateFilterMode,
            label: `Subscribed (${diffResult.alreadySubscribed.length})`,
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
              {selectedKeys.size} of {channels.length} selected
              {diffResult &&
                ` · ${diffResult.toAdd.length} new · ${diffResult.alreadySubscribed.length} already on account`}
            </p>
          </div>
          <button
            type="button"
            disabled={comparingDiff}
            onClick={onCompareWithAccount}
            className="sc-btn sc-btn-hover inline-flex items-center gap-1.5 px-2.5 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] text-[12px] font-medium cursor-pointer disabled:opacity-50"
          >
            <GitCompare className="w-3.5 h-3.5 text-[var(--sc-accent)]" strokeWidth={1.75} />
            {comparingDiff ? 'Comparing…' : 'Compare with Active Account'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="w-3.5 h-3.5 text-[var(--sc-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search channel title, @handle, or ID…"
              className="w-full pl-8 pr-2.5 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px] focus:outline-none focus:border-[var(--sc-accent)]"
            />
          </div>
          <button
            type="button"
            onClick={onSelectAllFiltered}
            className="sc-btn px-2 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium cursor-pointer"
          >
            All
          </button>
          <button
            type="button"
            onClick={onClearFiltered}
            className="sc-btn px-2 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] text-[11.5px] font-medium cursor-pointer"
          >
            None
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
            No channels match the current search or filter.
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

              return (
                <label
                  key={key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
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
                      {ch.title.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="text-[12.5px] font-medium truncate">{ch.title}</div>
                    <div className="text-[11px] text-[var(--sc-muted)] truncate">
                      {ch.handle ?? ch.channelId}
                    </div>
                  </div>
                  {isExisting && (
                    <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[var(--sc-surface-subtle)] text-[var(--sc-muted)] shrink-0">
                      Subscribed
                    </span>
                  )}
                  {ch.bell && ch.bell !== 'unknown' && (
                    <span
                      title={`Bell: ${ch.bell}`}
                      className="inline-flex items-center gap-0.5 text-[10.5px] text-[var(--sc-muted)] shrink-0"
                    >
                      <Bell className="w-3 h-3" strokeWidth={1.75} />
                      {ch.bell}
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
          Back
        </button>
        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onContinue}
          className="sc-btn sc-btn-hover px-4 py-2 sc-inner bg-[var(--sc-accent)] text-white text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
        >
          <span className="tabular-nums">Continue ({selectedCount})</span>
          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>
    </section>
  );
}
