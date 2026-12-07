import { ACCENT_EVENT } from '@/lib/accent';
import { applySystemBars } from '@/lib/systemBars';
import { buildTheme, shapeVars, textScalePx, type ThemeChoices } from './engine';
import type { AnimationLevel } from '@/types';
import type { ShapeStyle, TextScale } from './palettes';

export const THEME_STORAGE_KEY = 'tally-theme-v3';

export interface ThemeExtras {
  shape: ShapeStyle;
  textScale: TextScale;
  motion: AnimationLevel;
}

export interface LiveTheme {
  primaryHex: string;
  barHex: string;
  navHex: string;
  dark: boolean;
}

let live: LiveTheme | null = null;
export const getLiveTheme = () => live;

export function hasPersistedTheme(): boolean {
  try {
    return !!localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return false;
  }
}

/** Writes the whole look onto <html>, remembers it for the next cold start, and tells listeners. */
export function applyTheme(choices: ThemeChoices, extras: ThemeExtras): void {
  const root = document.documentElement;
  const built = buildTheme(choices);
  const vars = { ...built.vars, ...shapeVars(extras.shape) };

  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.classList.toggle('dark', choices.dark);
  root.style.fontSize = `${textScalePx(extras.textScale)}px`;
  root.classList.toggle('reduce-motion', extras.motion === 'reduced');
  root.classList.toggle('no-motion', extras.motion === 'none');

  live = { primaryHex: built.primaryHex, barHex: built.barHex, navHex: built.navHex, dark: choices.dark };

  try {
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ vars, dark: choices.dark, bar: built.barHex, nav: built.navHex, px: textScalePx(extras.textScale) })
    );
  } catch {
    // storage blocked: the theme is simply rebuilt on the next start
  }

  void applySystemBars(choices.dark, built.barHex, built.navHex);
  window.dispatchEvent(new Event(ACCENT_EVENT));
}
