import { useEffect } from 'react';
import { useSettingsStore } from '@/store/settingsStore';

/** Remembers the last resolved look so a cold start paints the right colours (see index.html). */
export const THEME_STORAGE_KEY = 'tally-theme-v4';

/**
 * Light, dark or follow-the-phone. The only thing this does is switch the
 * `dark` class on <html>: every colour for both modes lives in globals.css.
 */
export function useTheme() {
  const theme = useSettingsStore((s) => s.settings.theme);
  const loaded = useSettingsStore((s) => s.loaded);

  useEffect(() => {
    // Until the saved settings arrive, keep the look the boot script already applied.
    if (!loaded) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const run = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme === 'system' ? 'system' : dark ? 'dark' : 'light');
      } catch {
        // storage blocked: the app just paints from the system setting next time
      }
    };
    run();
    if (theme !== 'system') return;
    mq.addEventListener('change', run);
    return () => mq.removeEventListener('change', run);
  }, [loaded, theme]);
}
