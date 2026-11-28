import { ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { clearAllLocalData, saveSettings } from '../lib/storage';
import { applyThemePreference, getResolvedSystemTheme } from '../lib/theme';
import type { BellSyncMode, PacingPreset, ThemePreference, UserSettings } from '../lib/types';
import { ConfirmDialog } from './ConfirmDialog';

interface SettingsViewProps {
  settings: UserSettings;
  onRefreshState: () => Promise<void>;
}

export function SettingsView({ settings, onRefreshState }: SettingsViewProps) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const systemTheme = getResolvedSystemTheme();

  async function updateSettings(patch: Partial<UserSettings>) {
    const next = { ...settings, ...patch };
    if (patch.theme) {
      applyThemePreference(patch.theme);
    }
    await saveSettings(next);
    await onRefreshState();
  }

  return (
    <div className="space-y-3">
      <section className="sc-card p-4 space-y-2.5">
        <h2 className="text-[13.5px] font-semibold">Appearance</h2>
        <div className="grid grid-cols-3 gap-1 p-1 sc-inner bg-[var(--sc-surface-subtle)]">
          {(
            [
              { id: 'system', label: `System (${systemTheme === 'dark' ? 'Dark' : 'Light'})` },
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => void updateSettings({ theme: opt.id as ThemePreference })}
              className={`sc-btn py-1.5 px-2 rounded-[8px] text-[12px] font-medium cursor-pointer ${
                settings.theme === opt.id
                  ? 'bg-[var(--sc-surface)] text-[var(--sc-text)] shadow-xs'
                  : 'text-[var(--sc-muted)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="sc-card p-4 space-y-3">
        <h2 className="text-[13.5px] font-semibold">Transfer Defaults</h2>

        <div className="space-y-1">
          <label htmlFor="sc-default-pacing" className="text-[12px] text-[var(--sc-muted)] block">
            Default Pacing
          </label>
          <select
            id="sc-default-pacing"
            value={settings.defaultPacing}
            onChange={(e) => void updateSettings({ defaultPacing: e.target.value as PacingPreset })}
            className="w-full px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px]"
          >
            <option value="safe">Safe (1.8–3.5s jitter + batch pauses)</option>
            <option value="balanced">Balanced (0.9–1.6s jitter)</option>
            <option value="custom">Custom delay range</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="sc-min-delay"
              className="text-[11.5px] text-[var(--sc-muted)] block mb-1"
            >
              Custom Min (ms)
            </label>
            <input
              id="sc-min-delay"
              type="number"
              min={250}
              max={60000}
              value={settings.customMinDelayMs}
              onChange={(e) =>
                void updateSettings({
                  customMinDelayMs: Math.max(250, Number(e.target.value) || 250),
                })
              }
              className="w-full px-2.5 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px] tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="sc-max-delay"
              className="text-[11.5px] text-[var(--sc-muted)] block mb-1"
            >
              Custom Max (ms)
            </label>
            <input
              id="sc-max-delay"
              type="number"
              min={250}
              max={60000}
              value={settings.customMaxDelayMs}
              onChange={(e) =>
                void updateSettings({
                  customMaxDelayMs: Math.max(250, Number(e.target.value) || 250),
                })
              }
              className="w-full px-2.5 py-1.5 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px] tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="sc-default-bell" className="text-[12px] text-[var(--sc-muted)] block">
            Default Notification Bell Sync
          </label>
          <select
            id="sc-default-bell"
            value={settings.defaultBellSync}
            onChange={(e) =>
              void updateSettings({ defaultBellSync: e.target.value as BellSyncMode })
            }
            className="w-full px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px]"
          >
            <option value="keep-default">Keep YouTube default</option>
            <option value="preserve-source">Mirror source snapshot bell</option>
            <option value="all">All notifications</option>
            <option value="personalized">Personalized</option>
            <option value="none">None</option>
          </select>
        </div>

        <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer">
          <span className="text-[12.5px]">Desktop notifications on finish / pause</span>
          <input
            type="checkbox"
            checked={settings.notifyOnComplete}
            onChange={(e) => void updateSettings({ notifyOnComplete: e.target.checked })}
            className="w-4 h-4"
          />
        </label>

        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="text-[12.5px]">Prefer DOM fallback engine</span>
          <input
            type="checkbox"
            checked={settings.preferDomFallback}
            onChange={(e) => void updateSettings({ preferDomFallback: e.target.checked })}
            className="w-4 h-4"
          />
        </label>
      </section>

      <section className="sc-card p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--sc-success)]" strokeWidth={1.75} />
          <h2 className="text-[13.5px] font-semibold">Privacy & Data</h2>
        </div>
        <p className="text-[12px] text-[var(--sc-muted)] leading-relaxed">
          SubCaravan runs 100% locally inside your browser. No channel lists, credentials, or
          analytics ever leave your device.
        </p>
        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          className="sc-btn sc-btn-hover w-full py-2 px-3 sc-inner bg-[#D91B42]/10 text-[#D91B42] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          Clear All Local Snapshots & History
        </button>
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        destructive
        title="Clear all local data?"
        description="This permanently deletes all saved snapshots, active queue items, and run history from this browser profile."
        confirmLabel="Clear Everything"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          await clearAllLocalData();
          await onRefreshState();
          setConfirmClearOpen(false);
        }}
      />
    </div>
  );
}
