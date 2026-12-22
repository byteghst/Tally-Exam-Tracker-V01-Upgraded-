import { clsx } from 'clsx';
import lightLogo from '@/assets/brand/tally-light.svg';
import darkLogo from '@/assets/brand/tally-dark.svg';

interface BrandLogoProps {
  /** Height in pixels. The full logo is twice as wide as it is tall. */
  height?: number;
  /** `full` is the whole logo (mark, "Tally", "by nexa"); `mark` crops to the tally mark only. */
  variant?: 'full' | 'mark';
  /** `auto` follows the app's light/dark mode. Use `dark` or `light` on a surface that is always one colour. */
  tone?: 'auto' | 'light' | 'dark';
  className?: string;
}

// In the 200x100 artwork the tally mark spans about the left 79 units.
const MARK_WIDTH = 0.8;

/**
 * The Tally logo. Two artworks are supplied, one for each mode: the light
 * logo (black tile) on white, the dark logo (white bars) on black. Both are
 * rendered and CSS picks one from the `dark` class on <html>, so the logo is
 * right on the very first paint and changes the moment the theme changes.
 */
export function BrandLogo({ height = 40, variant = 'full', tone = 'auto', className }: BrandLogoProps) {
  const width = variant === 'mark' ? height * MARK_WIDTH : height * 2;
  const img = (src: string, cls: string) => (
    <img
      src={src}
      alt=""
      draggable={false}
      className={clsx('absolute left-0 top-0 max-w-none select-none', cls)}
      style={{ height, width: height * 2 }}
    />
  );
  return (
    <span
      role="img"
      aria-label="Tally by nexa"
      className={clsx('relative block shrink-0 overflow-hidden', className)}
      style={{ height, width }}
    >
      {tone !== 'dark' && img(lightLogo, tone === 'light' ? '' : 'dark:hidden')}
      {tone !== 'light' && img(darkLogo, tone === 'dark' ? '' : 'hidden dark:block')}
    </span>
  );
}
