import lightUrl from '@/assets/brand/tally-light.svg';
import darkUrl from '@/assets/brand/tally-dark.svg';

export type LogoTheme = 'light' | 'dark';
export interface BrandLogos {
  light: HTMLImageElement | null;
  dark: HTMLImageElement | null;
}

/** The logo artwork is twice as wide as it is tall. */
export const LOGO_ASPECT = 2;

const cache = new Map<LogoTheme, Promise<HTMLImageElement | null>>();

/**
 * Loads one of the two Tally logos (the very files shown in the app) as an
 * image a canvas can draw. The artwork has no width or height of its own, which
 * some browsers refuse to draw, so a fixed size is added before it is decoded.
 * Resolves to null if it can't be loaded, so a card still renders.
 */
export function loadBrandLogo(theme: LogoTheme): Promise<HTMLImageElement | null> {
  let promise = cache.get(theme);
  if (!promise) {
    promise = (async () => {
      try {
        const res = await fetch(theme === 'dark' ? darkUrl : lightUrl);
        if (!res.ok) throw new Error('logo not found');
        const svg = (await res.text()).replace('<svg ', '<svg width="1000" height="500" ');
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        return await new Promise<HTMLImageElement | null>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = url;
        });
      } catch {
        return null;
      }
    })().then((img) => {
      if (!img) cache.delete(theme); // allow a retry next time a card is opened
      return img;
    });
    cache.set(theme, promise);
  }
  return promise;
}

export async function loadBrandLogos(): Promise<BrandLogos> {
  const [light, dark] = await Promise.all([loadBrandLogo('light'), loadBrandLogo('dark')]);
  return { light, dark };
}
