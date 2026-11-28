import type { ThemePreference } from './types';

const THEME_STORAGE_KEY = 'subcaravan:color-scheme';

function suppressTransitionsForFrame(apply: () => void): void {
  const style = document.createElement('style');
  style.textContent = '*,*::before,*::after{transition:none !important}';
  document.head.appendChild(style);
  apply();
  // Force synchronous style resolution before restoring transitions
  void getComputedStyle(document.documentElement).colorScheme;
  requestAnimationFrame(() => {
    style.remove();
  });
}

export function applyThemePreference(theme: ThemePreference): void {
  suppressTransitionsForFrame(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    const content = theme === 'system' ? 'light dark' : theme;
    if (meta) {
      meta.setAttribute('content', content);
    }
    try {
      if (theme === 'system') {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      }
    } catch {
      // Ignore storage failures
    }
  });
}

export function getResolvedSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
