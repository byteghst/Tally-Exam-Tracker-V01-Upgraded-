/**
 * Material 3 Expressive palettes. Each one is a single seed colour; the full
 * colour scheme (primary, secondary, tertiary, containers, surfaces, outlines)
 * is generated from it in engine.ts, so every palette is balanced and passes
 * contrast in both light and dark.
 */

export interface PalettePreset {
  id: string;
  name: string;
  seed: string;
}

export const PALETTES: PalettePreset[] = [
  { id: 'fountain', name: 'Fountain pen', seed: '#2B49C9' },
  { id: 'persimmon', name: 'Persimmon', seed: '#F4511E' },
  { id: 'coral', name: 'Coral', seed: '#F0476C' },
  { id: 'sunbeam', name: 'Sunbeam', seed: '#F2A900' },
  { id: 'meadow', name: 'Meadow', seed: '#52B04A' },
  { id: 'lagoon', name: 'Lagoon', seed: '#00A39A' },
  { id: 'ocean', name: 'Ocean', seed: '#2085E8' },
  { id: 'indigo', name: 'Indigo', seed: '#5E6AD8' },
  { id: 'violet', name: 'Violet', seed: '#8A4FE0' },
  { id: 'orchid', name: 'Orchid', seed: '#D63AB0' },
  { id: 'graphite', name: 'Graphite', seed: '#6B7C8C' }
];

export const DEFAULT_PALETTE_ID = 'fountain';

export type SchemeStyle = 'expressive' | 'vibrant' | 'calm' | 'neutral';
export type ContrastChoice = 'standard' | 'medium' | 'high';
export type ShapeStyle = 'classic' | 'expressive' | 'round';
export type TextScale = 'small' | 'default' | 'large';

export const SCHEME_STYLES: { id: SchemeStyle; name: string; hint: string }[] = [
  { id: 'expressive', name: 'Expressive', hint: 'Playful, shifted hues' },
  { id: 'vibrant', name: 'Vibrant', hint: 'Bold and saturated' },
  { id: 'calm', name: 'Calm', hint: 'Soft and balanced' },
  { id: 'neutral', name: 'Neutral', hint: 'Nearly grey' }
];

export const CONTRAST_CHOICES: { id: ContrastChoice; name: string; level: number }[] = [
  { id: 'standard', name: 'Standard', level: 0 },
  { id: 'medium', name: 'Medium', level: 0.5 },
  { id: 'high', name: 'High', level: 1 }
];

/** Corner radii in px for each shape style: [card, control, button-height factor unused]. */
export const SHAPES: Record<ShapeStyle, { card: number; control: number; sheet: number; name: string }> = {
  classic: { card: 10, control: 8, sheet: 18, name: 'Classic' },
  expressive: { card: 18, control: 14, sheet: 28, name: 'Expressive' },
  round: { card: 32, control: 24, sheet: 40, name: 'Round' }
};

export const TEXT_SCALES: Record<TextScale, { px: number; name: string }> = {
  small: { px: 15, name: 'Small' },
  default: { px: 16, name: 'Default' },
  large: { px: 18, name: 'Large' }
};
