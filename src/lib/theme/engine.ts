import {
  Blend,
  DynamicScheme,
  Hct,
  MaterialDynamicColors as MDC,
  Variant,
  argbFromHex,
  blueFromArgb,
  greenFromArgb,
  hexFromArgb,
  redFromArgb
} from '@material/material-color-utilities';
import {
  CONTRAST_CHOICES,
  DEFAULT_PALETTE_ID,
  PALETTES,
  SHAPES,
  TEXT_SCALES,
  type ContrastChoice,
  type SchemeStyle,
  type ShapeStyle,
  type TextScale
} from './palettes';

/**
 * Material 3 Expressive theme engine.
 *
 * Takes a seed colour and a few choices, asks Google's Material colour library
 * for a full dynamic scheme (2025 spec), and returns the colours as CSS
 * variables holding "r g b" triplets, so Tailwind can add alpha to any of them.
 */

export interface ThemeChoices {
  palette: string;
  customSeed?: string;
  style: SchemeStyle;
  contrast: ContrastChoice;
  dark: boolean;
  /** Dark theme with true-black surfaces. Ignored in light. */
  amoled: boolean;
}

export interface BuiltTheme {
  vars: Record<string, string>;
  /** page colour, for the phone's status bar and the browser's address bar */
  barHex: string;
  /** navigation bar colour */
  navHex: string;
  /** primary colour as #RRGGBB, for canvas drawings */
  primaryHex: string;
}

const VARIANTS: Record<SchemeStyle, Variant> = {
  expressive: Variant.EXPRESSIVE,
  vibrant: Variant.VIBRANT,
  calm: Variant.TONAL_SPOT,
  neutral: Variant.NEUTRAL
};

type Rgb = [number, number, number];

const toRgb = (argb: number): Rgb => [redFromArgb(argb), greenFromArgb(argb), blueFromArgb(argb)];
const triplet = ([r, g, b]: Rgb) => `${Math.round(r)} ${Math.round(g)} ${Math.round(b)}`;
const hexOf = (rgb: Rgb) =>
  `#${rgb.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t
];

export function resolveSeed(choices: Pick<ThemeChoices, 'palette' | 'customSeed'>): string {
  if (choices.palette === 'custom' && choices.customSeed) {
    const m = /^#?([0-9a-f]{6})$/i.exec(choices.customSeed.trim());
    if (m) return `#${m[1].toUpperCase()}`;
  }
  const preset = PALETTES.find((p) => p.id === choices.palette) ?? PALETTES.find((p) => p.id === DEFAULT_PALETTE_ID)!;
  return preset.seed;
}

/** A colour with fixed meaning (success, warning, rose) nudged toward the seed so it sits in the palette. */
function semantic(baseHex: string, seedArgb: number, dark: boolean) {
  const harmonised = Hct.fromInt(Blend.harmonize(argbFromHex(baseHex), seedArgb));
  const chroma = Math.max(harmonised.chroma, 40);
  const at = (tone: number) => toRgb(Hct.from(harmonised.hue, chroma, tone).toInt());
  return dark
    ? { color: at(78), container: at(28), onContainer: at(90) }
    : { color: at(42), container: at(90), onContainer: at(10) };
}

export function buildTheme(choices: ThemeChoices): BuiltTheme {
  const seed = resolveSeed(choices);
  const seedArgb = argbFromHex(seed);
  const contrastLevel = CONTRAST_CHOICES.find((c) => c.id === choices.contrast)?.level ?? 0;

  const scheme = new DynamicScheme({
    sourceColorHct: Hct.fromInt(seedArgb),
    variant: VARIANTS[choices.style],
    contrastLevel,
    isDark: choices.dark,
    platform: 'phone',
    specVersion: '2025'
  });

  const c = (role: { getArgb(s: DynamicScheme): number }): Rgb => toRgb(role.getArgb(scheme));

  let surface = c(MDC.surface);
  let surfaceDim = c(MDC.surfaceDim);
  let surfaceBright = c(MDC.surfaceBright);
  let scLowest = c(MDC.surfaceContainerLowest);
  let scLow = c(MDC.surfaceContainerLow);
  let sc = c(MDC.surfaceContainer);
  let scHigh = c(MDC.surfaceContainerHigh);
  let scHighest = c(MDC.surfaceContainerHighest);

  // Paper, not tinted Material surfaces: near-neutral tones carrying only a hint
  // of the ink's hue, so every palette reads as the same book in a different ink.
  const inkHue = Hct.fromInt(seedArgb).hue;
  const paper = (tone: number, chroma = 4) => toRgb(Hct.from(inkHue, chroma, tone).toInt());
  if (choices.dark) {
    [surface, surfaceDim, surfaceBright] = [paper(6), paper(6), paper(24, 6)];
    [scLowest, scLow, sc, scHigh, scHighest] = [paper(10, 6), paper(9, 6), paper(13, 7), paper(17, 8), paper(21, 9)];
  } else {
    [surface, surfaceDim, surfaceBright] = [paper(98.5, 1), paper(91), paper(99, 1)];
    [scLowest, scLow, sc, scHigh, scHighest] = [paper(100, 0), paper(97, 3), paper(95.5, 4), paper(93.5, 5), paper(91.5, 6)];
  }

  if (choices.dark && choices.amoled) {
    const black: Rgb = [0, 0, 0];
    surface = black;
    surfaceDim = black;
    surfaceBright = mix(black, surfaceBright, 0.55);
    scLowest = black;
    scLow = mix(black, scLow, 0.55);
    sc = mix(black, sc, 0.6);
    scHigh = mix(black, scHigh, 0.7);
    scHighest = mix(black, scHighest, 0.8);
  }

  const contrast = contrastLevel * 8;
  const onSurface = choices.dark ? paper(93 + contrast / 2, 6) : paper(13 - contrast, 22);
  const onSurfaceVariant = choices.dark ? paper(74 + contrast, 10) : paper(38 - contrast, 20);
  const outline = c(MDC.outline);
  const rule = choices.dark ? paper(25 + contrast * 3, 10) : paper(89 - contrast * 3, 8);
  const primary = c(MDC.primary);
  const onPrimary = c(MDC.onPrimary);

  const success = semantic('#2E9E5B', seedArgb, choices.dark);
  const warning = semantic('#E0A100', seedArgb, choices.dark);
  const rose = semantic('#E0507A', seedArgb, choices.dark);

  const vars: Record<string, string> = {
    '--surface': triplet(surface),
    '--surface-dim': triplet(surfaceDim),
    '--surface-bright': triplet(surfaceBright),
    '--sc-lowest': triplet(scLowest),
    '--sc-low': triplet(scLow),
    '--sc': triplet(sc),
    '--sc-high': triplet(scHigh),
    '--sc-highest': triplet(scHighest),
    '--surface-raised': triplet(sc),

    '--ink': triplet(onSurface),
    '--ink-muted': triplet(onSurfaceVariant),
    '--ink-faint': triplet(mix(onSurfaceVariant, surface, choices.dark ? 0.32 : 0.28)),
    '--outline': triplet(outline),
    '--outline-variant': triplet(rule),
    '--border': triplet(rule),
    '--highlight': choices.dark ? '122 98 0' : '255 226 92',

    '--accent': triplet(primary),
    '--on-accent': triplet(onPrimary),
    '--accent-soft': triplet(c(MDC.primaryContainer)),
    '--on-accent-soft': triplet(c(MDC.onPrimaryContainer)),
    '--accent-hover': triplet(mix(primary, onPrimary, 0.08)),
    '--accent-pressed': triplet(mix(primary, onPrimary, 0.14)),
    '--accent-border': triplet(mix(primary, surface, 0.55)),
    '--accent-ink': triplet(primary),

    '--secondary': triplet(c(MDC.secondary)),
    '--on-secondary': triplet(c(MDC.onSecondary)),
    '--secondary-container': triplet(c(MDC.secondaryContainer)),
    '--on-secondary-container': triplet(c(MDC.onSecondaryContainer)),

    '--tertiary': triplet(c(MDC.tertiary)),
    '--on-tertiary': triplet(c(MDC.onTertiary)),
    '--tertiary-container': triplet(c(MDC.tertiaryContainer)),
    '--on-tertiary-container': triplet(c(MDC.onTertiaryContainer)),

    '--danger': triplet(c(MDC.error)),
    '--on-solid': triplet(c(MDC.onError)),
    '--danger-container': triplet(c(MDC.errorContainer)),
    '--on-danger-container': triplet(c(MDC.onErrorContainer)),

    '--forest': triplet(success.color),
    '--forest-container': triplet(success.container),
    '--on-forest-container': triplet(success.onContainer),
    '--saffron': triplet(warning.color),
    '--saffron-container': triplet(warning.container),
    '--on-saffron-container': triplet(warning.onContainer),
    '--rose': triplet(rose.color),
    '--rose-container': triplet(rose.container),
    '--on-rose-container': triplet(rose.onContainer),

    '--inverse-surface': triplet(c(MDC.inverseSurface)),
    '--inverse-on-surface': triplet(c(MDC.inverseOnSurface)),
    '--inverse-primary': triplet(c(MDC.inversePrimary)),
    '--scrim': triplet(c(MDC.scrim)),
    '--shadow': triplet(c(MDC.shadow))
  };

  return { vars, barHex: hexOf(surface), navHex: hexOf(scLowest), primaryHex: hexOf(primary) };
}

export function shapeVars(shape: ShapeStyle): Record<string, string> {
  const s = SHAPES[shape] ?? SHAPES.expressive;
  return {
    '--radius-card': `${s.card}px`,
    '--radius-control': `${s.control}px`,
    '--radius-sheet': `${s.sheet}px`
  };
}

export function textScalePx(scale: TextScale): number {
  return (TEXT_SCALES[scale] ?? TEXT_SCALES.default).px;
}

export { hexFromArgb };
