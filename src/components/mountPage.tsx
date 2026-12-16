import { type ReactElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { localizeDocument, type MessageKey } from '../lib/i18n';
import { watchSettings } from '../lib/storage';
import { applyThemePreference } from '../lib/theme';
import type { UserSettings } from '../lib/types';
import '../styles/app.css';

export function mountPage(title: MessageKey, render: (settings: UserSettings) => ReactElement) {
  const element = document.getElementById('root');
  if (!element) return;
  const root = createRoot(element);

  // Reuse the React tree so switching languages preserves open tabs and drafts.
  watchSettings((settings) => {
    localizeDocument(title);
    applyThemePreference(settings.theme);
    root.render(<StrictMode>{render(settings)}</StrictMode>);
  });
}
