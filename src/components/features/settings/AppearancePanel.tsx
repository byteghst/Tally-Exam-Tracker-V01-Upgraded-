import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, Pipette } from 'lucide-react';
import { clsx } from 'clsx';
import { Segmented } from '@/components/ui/Segmented';
import { ToggleRow } from '@/components/ui/Switch';
import { useSettingsStore } from '@/store/settingsStore';
import { buildTheme, resolveSeed } from '@/lib/theme/engine';
import {
  CONTRAST_CHOICES,
  PALETTES,
  SCHEME_STYLES,
  SHAPES,
  TEXT_SCALES,
  type ContrastChoice,
  type SchemeStyle,
  type ShapeStyle,
  type TextScale
} from '@/lib/theme/palettes';
import { springBouncy } from '@/lib/motion';
import type { AnimationLevel, ThemeMode } from '@/types';

const rgbCss = (triplet: string) => `rgb(${triplet})`;

function Label({ children }: { children: string }) {
  return <p className="mb-3 text-title-sm text-ink">{children}</p>;
}

/** One palette: a rounded square split into primary, secondary and tertiary tones. */
function Swatch({
  name,
  colors,
  selected,
  onClick
}: {
  name: string;
  colors: [string, string, string];
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`${name} palette`}
      className="group flex flex-col items-center gap-1.5 focus-visible:outline-none"
    >
      <motion.span
        animate={{ scale: selected ? 1.06 : 1 }}
        transition={springBouncy}
        className={clsx(
          'relative grid h-16 w-16 grid-cols-2 grid-rows-2 overflow-hidden transition-[border-radius,box-shadow] duration-300 ease-spatial',
          selected ? 'rounded-[50%] ring-2 ring-accent ring-offset-2 ring-offset-surface-container-high' : 'rounded-[22px] group-active:rounded-[12px]'
        )}
      >
        <span className="col-span-2" style={{ background: colors[0] }} />
        <span style={{ background: colors[1] }} />
        <span style={{ background: colors[2] }} />
        {selected && (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-black">
              <Check size={16} strokeWidth={3.2} />
            </span>
          </span>
        )}
      </motion.span>
      <span className={clsx('text-label-md', selected ? 'text-ink' : 'text-ink-muted')}>{name}</span>
    </button>
  );
}

/**
 * Settings → Appearance: everything that shapes the Material 3 Expressive look.
 * Changes apply live (useTheme) and sync to the account with the other settings.
 */
export function AppearancePanel() {
  const { settings, updateSettings } = useSettingsStore();

  const palette = settings.palette ?? 'violet';
  const style = settings.schemeStyle ?? 'expressive';
  const contrast = settings.contrast ?? 'standard';
  const shape = settings.shapeStyle ?? 'expressive';
  const textScale = settings.textScale ?? 'default';
  const isDarkNow = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  // Preview colours: each preset rendered in the current style, in light.
  const previews = useMemo(
    () =>
      PALETTES.map((p) => {
        const v = buildTheme({ palette: p.id, style, contrast: 'standard', dark: false, amoled: false }).vars;
        return {
          ...p,
          colors: [rgbCss(v['--accent']), rgbCss(v['--secondary-container']), rgbCss(v['--tertiary-container'])] as [
            string,
            string,
            string
          ]
        };
      }),
    [style]
  );

  const customSeed = resolveSeed({ palette: 'custom', customSeed: settings.customSeed ?? '#6750A4' });
  const customSelected = palette === 'custom';
  const customColors = useMemo(() => {
    const v = buildTheme({ palette: 'custom', customSeed, style, contrast: 'standard', dark: false, amoled: false }).vars;
    return [rgbCss(v['--accent']), rgbCss(v['--secondary-container']), rgbCss(v['--tertiary-container'])] as [
      string,
      string,
      string
    ];
  }, [customSeed, style]);

  return (
    <div className="space-y-8">
      <Segmented<ThemeMode>
        label="Theme"
        value={settings.theme}
        onChange={(theme) => updateSettings({ theme })}
        options={[
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
          { value: 'system', label: 'Auto' }
        ]}
      />

      <div>
        <Label>Colour palette</Label>
        <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-6">
          {previews.map((p) => (
            <Swatch
              key={p.id}
              name={p.name}
              colors={p.colors}
              selected={palette === p.id}
              onClick={() => updateSettings({ palette: p.id })}
            />
          ))}
          <div className="flex flex-col items-center gap-1.5">
            <label
              className={clsx(
                'relative grid h-16 w-16 cursor-pointer place-items-center overflow-hidden transition-[border-radius] duration-300 ease-spatial',
                customSelected ? 'rounded-[50%] ring-2 ring-accent ring-offset-2 ring-offset-surface-container-high' : 'rounded-[22px] active:rounded-[12px]'
              )}
              style={{ background: customSelected ? undefined : 'conic-gradient(#f4511e, #f2a900, #52b04a, #00a39a, #2085e8, #8a4fe0, #d63ab0, #f4511e)' }}
            >
              {customSelected && (
                <span className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                  <span className="col-span-2" style={{ background: customColors[0] }} />
                  <span style={{ background: customColors[1] }} />
                  <span style={{ background: customColors[2] }} />
                </span>
              )}
              <span className="relative grid h-7 w-7 place-items-center rounded-full bg-white/90 text-black">
                <Pipette size={15} strokeWidth={2.6} />
              </span>
              <input
                type="color"
                aria-label="Pick your own colour"
                value={customSeed.toLowerCase()}
                onChange={(e) => updateSettings({ palette: 'custom', customSeed: e.target.value.toUpperCase() })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
            <span className={clsx('text-label-md', customSelected ? 'text-ink' : 'text-ink-muted')}>Custom</span>
          </div>
        </div>
        <p className="mt-3 text-label-md font-normal text-ink-muted">
          Pick a colour and Tally builds the whole scheme around it: primary, secondary, tertiary and every surface.
        </p>
      </div>

      <div>
        <Label>Colour style</Label>
        <div className="flex flex-wrap gap-2">
          {SCHEME_STYLES.map((s) => {
            const active = style === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateSettings({ schemeStyle: s.id as SchemeStyle })}
                className={clsx(
                  'state-layer flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-label-lg transition-colors duration-300',
                  active ? 'bg-secondary-container text-secondary-on-container' : 'bg-surface-container-highest text-ink-muted'
                )}
              >
                {active && <Check size={15} strokeWidth={3} />}
                {s.name}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-label-md font-normal text-ink-muted">
          {SCHEME_STYLES.find((s) => s.id === style)?.hint}.
        </p>
      </div>

      <Segmented<ContrastChoice>
        label="Contrast"
        value={contrast}
        onChange={(c) => updateSettings({ contrast: c })}
        options={CONTRAST_CHOICES.map((c) => ({ value: c.id, label: c.name }))}
      />

      <ToggleRow
        label="True black in dark"
        hint="Pure black surfaces: saves battery on OLED screens"
        checked={settings.amoled === true}
        onChange={(amoled) => updateSettings({ amoled })}
      />
      {settings.amoled === true && settings.theme === 'light' && !isDarkNow && (
        <p className="-mt-5 text-label-md font-normal text-ink-muted">Takes effect when the dark theme is on.</p>
      )}

      <Segmented<ShapeStyle>
        label="Shapes"
        value={shape}
        onChange={(shapeStyle) => updateSettings({ shapeStyle })}
        options={(Object.keys(SHAPES) as ShapeStyle[]).map((k) => ({ value: k, label: SHAPES[k].name }))}
      />

      <Segmented<TextScale>
        label="Text size"
        value={textScale}
        onChange={(t) => updateSettings({ textScale: t })}
        options={(Object.keys(TEXT_SCALES) as TextScale[]).map((k) => ({ value: k, label: TEXT_SCALES[k].name }))}
      />

      <Segmented<AnimationLevel>
        label="Motion"
        value={settings.animationLevel}
        onChange={(animationLevel) => updateSettings({ animationLevel })}
        options={[
          { value: 'full', label: 'Springy' },
          { value: 'reduced', label: 'Calm' },
          { value: 'none', label: 'Off' }
        ]}
      />
    </div>
  );
}
