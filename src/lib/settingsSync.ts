import { setLanguage } from './i18n';
import { DEFAULT_SETTINGS, getSettings, STORAGE_KEYS } from './storage';
import type { UserSettings } from './types';

// Start once per extension page or worker. Apply the catalog before notifying
// the UI and let worker events wait for queued changes via ready().
export function startSettingsSync(onChange?: (settings: UserSettings) => void | Promise<void>) {
  async function refresh() {
    const settings = await getSettings().catch(() => DEFAULT_SETTINGS);
    await setLanguage(settings.language);
    await onChange?.(settings);
  }

  let pending = Promise.resolve();
  function enqueue() {
    pending = pending.then(refresh).catch((error) => {
      console.error('Failed to apply extension settings', error);
    });
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[STORAGE_KEYS.settings]) enqueue();
  });
  enqueue();
  return { ready: () => pending };
}
