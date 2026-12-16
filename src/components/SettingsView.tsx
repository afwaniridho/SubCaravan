import { ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatPacingRange, t } from '../lib/i18n';
import { languageNames } from '../lib/languages';
import { clearAllLocalData, PACING_PRESETS, saveSettings } from '../lib/storage';
import { getResolvedSystemTheme } from '../lib/theme';
import type { UserSettings } from '../lib/types';
import { ConfirmDialog } from './ConfirmDialog';
import { BellSelect, SelectField } from './SelectField';

interface SettingsViewProps {
  settings: UserSettings;
  onRefreshState: () => Promise<void>;
}

export function SettingsView({ settings, onRefreshState }: SettingsViewProps) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const systemTheme = getResolvedSystemTheme();

  async function updateSettings(patch: Partial<UserSettings>) {
    await saveSettings({ ...settings, ...patch });
  }

  return (
    <div className="space-y-3">
      <section className="sc-card p-4 space-y-2.5">
        <h2 className="text-[13.5px] font-semibold">{t('appearance')}</h2>
        <div className="grid grid-cols-3 gap-1 p-1 sc-inner bg-[var(--sc-surface-subtle)]">
          {(
            [
              { id: 'system', label: t('systemTheme', t(systemTheme)) },
              { id: 'light', label: t('light') },
              { id: 'dark', label: t('dark') },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => void updateSettings({ theme: opt.id })}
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
        <SelectField
          id="sc-language"
          label={t('language')}
          value={settings.language}
          onChange={(language) => void updateSettings({ language })}
          options={{ auto: t('languageAuto'), ...languageNames }}
          optionLanguage={(key) => (key === 'auto' ? undefined : key)}
        />
      </section>

      <section className="sc-card p-4 space-y-3">
        <h2 className="text-[13.5px] font-semibold">{t('defaults')}</h2>

        <SelectField
          id="sc-default-pacing"
          label={t('defaultPacing')}
          value={settings.defaultPacing}
          onChange={(defaultPacing) => void updateSettings({ defaultPacing })}
          options={{
            safe: t('safeOption', formatPacingRange(PACING_PRESETS.safe)),
            balanced: t('balancedOption', formatPacingRange(PACING_PRESETS.balanced)),
            custom: t('customOption'),
          }}
        />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="sc-min-delay"
              className="text-[11.5px] text-[var(--sc-muted)] block mb-1"
            >
              {t('minDelay')}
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
              {t('maxDelay')}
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

        <BellSelect
          id="sc-default-bell"
          label={t('defaultBell')}
          value={settings.defaultBellSync}
          onChange={(defaultBellSync) => void updateSettings({ defaultBellSync })}
        />

        <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer">
          <span className="text-[12.5px]">{t('desktopNotifications')}</span>
          <input
            type="checkbox"
            checked={settings.notifyOnComplete}
            onChange={(e) => void updateSettings({ notifyOnComplete: e.target.checked })}
            className="w-4 h-4 shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="text-[12.5px]">{t('preferDom')}</span>
          <input
            type="checkbox"
            checked={settings.preferDomFallback}
            onChange={(e) => void updateSettings({ preferDomFallback: e.target.checked })}
            className="w-4 h-4 shrink-0"
          />
        </label>
      </section>

      <section className="sc-card p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--sc-success)]" strokeWidth={1.75} />
          <h2 className="text-[13.5px] font-semibold">{t('privacyData')}</h2>
        </div>
        <p className="text-[12px] text-[var(--sc-muted)] leading-relaxed">{t('privacyHelp')}</p>
        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          className="sc-btn sc-btn-hover w-full py-2 px-3 sc-inner bg-[#D91B42]/10 text-[#D91B42] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t('clearData')}
        </button>
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        destructive
        title={t('clearTitle')}
        description={t('clearBody')}
        confirmLabel={t('clearConfirm')}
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
