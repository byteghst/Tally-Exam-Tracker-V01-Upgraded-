import { Capacitor, registerPlugin } from '@capacitor/core';

/**
 * Colours of the phone's status bar (top) and navigation bar (bottom). They
 * follow the live Material scheme: the status bar matches the page, the
 * navigation bar matches the bottom navigation bar, so both read as part of the app.
 */
const FALLBACK = {
  light: { bar: '#FFF7FD', nav: '#F4EAF6' },
  dark: { bar: '#141018', nav: '#201B26' }
};

interface SystemBarsPlugin {
  apply(options: { color: string; navColor?: string; darkIcons: boolean }): Promise<void>;
}

// Implemented natively in ci/force-signing.sh (SystemBarsPlugin.java).
const SystemBars = registerPlugin<SystemBarsPlugin>('SystemBars');

/** Recolours the system bars and the browser's address-bar colour. */
export async function applySystemBars(dark: boolean, barHex?: string, navHex?: string): Promise<void> {
  const fb = dark ? FALLBACK.dark : FALLBACK.light;
  const color = barHex ?? fb.bar;
  const navColor = navHex ?? barHex ?? fb.nav;

  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);

  if (Capacitor.getPlatform() !== 'android') return;
  try {
    await SystemBars.apply({ color, navColor, darkIcons: !dark });
  } catch {
    // Purely cosmetic: if the native side is missing, the bars just keep their default colours.
  }
}
