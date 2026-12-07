/**
 * Colour helpers for canvas drawings (share cards, the PDF report). The app's
 * colours come from the Material 3 theme engine (lib/theme); drawings read the
 * live primary from the CSS variables through `cardAccent`. `getAccent()` is
 * always null, and `initAccent()` clears anything an older version saved.
 */

export type Rgb = [number, number, number];
export interface Hsv {
  h: number;
  s: number;
  v: number;
}
export type AccentMode = 'light' | 'dark';

export const ACCENT_STORAGE_KEY = 'tally-accent-v1';
export const ACCENT_CSS_STORAGE_KEY = 'tally-accent-css-v1';
export const ACCENT_STYLE_ID = 'tally-accent-style';
export const ACCENT_EVENT = 'tally:accent-changed';

/** The built-in muted clay, as in globals.css. */
export const DEFAULT_ACCENT_LIGHT = '#9C5B45';
export const DEFAULT_ACCENT_DARK = '#C88C76';

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [20, 16, 12];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function normalizeHex(input: string): string | null {
  const m = /^\s*#?([0-9a-f]{3}|[0-9a-f]{6})\s*$/i.exec(input);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return `#${h.toUpperCase()}`;
}

export function hexToRgb(hex: string): Rgb {
  const n = normalizeHex(hex) ?? DEFAULT_ACCENT_LIGHT;
  return [parseInt(n.slice(1, 3), 16), parseInt(n.slice(3, 5), 16), parseInt(n.slice(5, 7), 16)];
}

export function rgbToHex([r, g, b]: Rgb): string {
  const part = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${part(r)}${part(g)}${part(b)}`.toUpperCase();
}

export const rgbTriplet = ([r, g, b]: Rgb): string => `${Math.round(r)} ${Math.round(g)} ${Math.round(b)}`;

const linear = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance([r, g, b]: Rgb): number {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG contrast ratio, 1 (none) to 21 (black on white). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** `t` of the way from a to b. */
export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Black or white (a warm near-black), whichever reads better on top of `bg`. */
export function onColor(bg: Rgb): Rgb {
  return contrastRatio(WHITE, bg) >= contrastRatio(BLACK, bg) ? WHITE : BLACK;
}

export interface CardAccent {
  /** Exact colour for lines, bars, fills. */
  accent: string;
  /** Readable version for text drawn in the accent colour. */
  ink: string;
  /** Soft tint for area fills and chips. */
  soft: string;
}

/** Accent colours for canvas drawings: the live Material primary (falls back to the built-in colour). */
export function cardAccent(mode: AccentMode, _bgHex: string, defaults: { soft: string }): CardAccent {
  const base = cssPrimaryHex() ?? (mode === 'light' ? DEFAULT_ACCENT_LIGHT : DEFAULT_ACCENT_DARK);
  return { accent: base, ink: base, soft: defaults.soft };
}

/** The current primary colour as #RRGGBB, read from the live theme variables. */
function cssPrimaryHex(): string | null {
  if (typeof document === 'undefined') return null;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const parts = raw.split(/\s+/).map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return rgbToHex(parts as Rgb);
}

/** "rgba(r,g,b,a)" from a #RRGGBB colour. */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** No custom accent exists any more. */
export function getAccent(): string | null {
  return null;
}

export function subscribeAccent(listener: () => void): () => void {
  window.addEventListener(ACCENT_EVENT, listener);
  return () => window.removeEventListener(ACCENT_EVENT, listener);
}

/** Kept so older callers compile; does nothing. */
export function setAccent(_input: string, _options: { animate?: boolean } = {}): void {}

/** Kept so older callers compile; does nothing. */
export function resetAccent(): void {}

export function getEffectiveAccentHex(): string {
  if (typeof document === 'undefined') return DEFAULT_ACCENT_LIGHT;
  return cssPrimaryHex() ?? (document.documentElement.classList.contains('dark') ? DEFAULT_ACCENT_DARK : DEFAULT_ACCENT_LIGHT);
}

/** Call once at startup: wipes a custom accent saved by an earlier version. */
export function initAccent(): void {
  if (typeof document === 'undefined') return;
  document.getElementById(ACCENT_STYLE_ID)?.remove();
  try {
    localStorage.removeItem(ACCENT_STORAGE_KEY);
    localStorage.removeItem(ACCENT_CSS_STORAGE_KEY);
  } catch {
    // storage blocked: nothing to clear
  }
}
