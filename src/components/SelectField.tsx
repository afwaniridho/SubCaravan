import { ChevronDown } from 'lucide-react';
import { t } from '../lib/i18n';
import type { BellSyncMode } from '../lib/types';

interface SelectFieldProps<T extends string> {
  id: string;
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Record<T, string>;
  optionLanguage?: (key: T) => string | undefined;
}

// Native selects clip long translations. Let the visible label wrap and keep
// the native control for its keyboard, screen reader and popup behavior.
export function SelectField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  optionLanguage,
}: SelectFieldProps<T>) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-[12px] text-[var(--sc-muted)] block">
        {label}
      </label>
      <div className="relative px-3 py-2 sc-inner bg-[var(--sc-surface-subtle)] border border-[var(--sc-border)] text-[12.5px] focus-within:outline-2 focus-within:outline-[var(--sc-accent)]">
        <div aria-hidden="true" className="flex items-center justify-between gap-2">
          <span lang={optionLanguage?.(value)} dir="auto">
            {options[value]}
          </span>
          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
        </div>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        >
          {(Object.keys(options) as T[]).map((key) => (
            <option key={key} value={key} lang={optionLanguage?.(key)} dir="auto">
              {options[key]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function BellSelect(props: Omit<SelectFieldProps<BellSyncMode>, 'options'>) {
  return (
    <SelectField
      {...props}
      options={{
        'keep-default': t('bellDefault'),
        'preserve-source': t('bellSource'),
        all: t('bellAll'),
        personalized: t('bellPersonalized'),
        none: t('bellNone'),
      }}
    />
  );
}
