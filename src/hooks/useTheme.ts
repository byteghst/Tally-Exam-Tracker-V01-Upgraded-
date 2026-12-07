import { useEffect } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { applyTheme, hasPersistedTheme } from '@/lib/theme/apply';

/**
 * Builds the Material 3 Expressive scheme from Settings → Appearance (palette,
 * style, contrast, light/dark, true black, shape, text size, motion) and writes
 * it onto <html>. Follows the phone's own dark mode when the theme is "system".
 */
export function useTheme() {
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useSettingsStore((s) => s.loaded);

  useEffect(() => {
    // Before the saved settings arrive, keep the look remembered from last time
    // instead of flashing the defaults.
    if (!loaded && hasPersistedTheme()) return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const run = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
      applyTheme(
        {
          palette: settings.palette ?? 'violet',
          customSeed: settings.customSeed,
          style: settings.schemeStyle ?? 'expressive',
          contrast: settings.contrast ?? 'standard',
          dark,
          amoled: settings.amoled === true
        },
        {
          shape: settings.shapeStyle ?? 'expressive',
          textScale: settings.textScale ?? 'default',
          motion: settings.animationLevel ?? 'full'
        }
      );
    };
    run();
    if (settings.theme !== 'system') return;
    mq.addEventListener('change', run);
    return () => mq.removeEventListener('change', run);
  }, [
    loaded,
    settings.theme,
    settings.palette,
    settings.customSeed,
    settings.schemeStyle,
    settings.contrast,
    settings.amoled,
    settings.shapeStyle,
    settings.textScale,
    settings.animationLevel
  ]);
}
