// Generates every app icon, the Android adaptive-icon layers and the launch
// screen from one drawing, so the logo can never drift between them.
//
// The drawing is the original Tally logo: pure black, four white bars and one
// orange stroke. Coordinates below are measured from the original artwork
// (1254 x 1254), so it is reproduced exactly.
//
// Runs automatically before every build (see "build" in package.json). Output:
//   public/icons/*      PWA / browser icons
//   resources/*         source images for `@capacitor/assets` (Android icon + splash)
//
// If the image library is unavailable for any reason this only warns and the
// build carries on with whatever icons already exist, it never fails a build.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const BLACK = '#000000';
const WHITE = '#FFFFFF';
const ORANGE = '#FE5018';
const BOX = 1254; // size of the original artwork
const CENTER = BOX / 2;

/**
 * The mark, scaled around the centre of the artwork box.
 * The white bars use crispEdges so their straight edges land exactly on pixel
 * boundaries at every icon size (no soft, blurry sides); the diagonal stays
 * anti-aliased.
 */
function mark(scale) {
  return `
  <g transform="translate(${CENTER} ${CENTER}) scale(${scale}) translate(${-CENTER} ${-CENTER})">
    <g shape-rendering="crispEdges" fill="${WHITE}">
      <rect x="376" y="316" width="92" height="611"/>
      <rect x="515" y="316" width="89" height="611"/>
      <rect x="651" y="316" width="88" height="611"/>
      <rect x="787" y="316" width="91" height="611"/>
    </g>
    <polygon points="248,702 1006,374 1006,474 248,801" fill="${ORANGE}"/>
  </g>`;
}

/** A square image: optional solid background (with optional rounded corners) plus the mark. */
function drawing({ size, background = null, radius = 0, markScale = 1 }) {
  const bg = background ? `<rect width="${BOX}" height="${BOX}" rx="${radius}" fill="${background}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${BOX} ${BOX}">${bg}${markScale > 0 ? mark(markScale) : ''}</svg>`;
}

const ROUND = 274; // corner radius for the rounded tile, in artwork units

// markScale 1 = the artwork exactly as drawn (the mark is about 60% of the tile
// wide). Android only shows the middle two thirds of the adaptive-icon layer, so
// the launcher layers are sized to fill that area: the four bars reach the edge
// of the visible circle, and only the very tips of the orange stroke can touch it.
const JOBS = [
  // browser / PWA
  { file: 'public/icons/icon-192.png', size: 192, background: BLACK, radius: ROUND, markScale: 1.12 },
  { file: 'public/icons/icon-512.png', size: 512, background: BLACK, radius: ROUND, markScale: 1.12 },
  { file: 'public/icons/icon-512-maskable.png', size: 512, background: BLACK, radius: 0, markScale: 1.05 },
  { file: 'public/icons/apple-touch-icon.png', size: 180, background: BLACK, radius: 0, markScale: 1.1 },
  // Android launcher (adaptive icon layers + legacy icon): enlarged from 0.9 / 0.91
  { file: 'resources/icon.png', size: 1024, background: BLACK, radius: 0, markScale: 1.05 },
  { file: 'resources/icon-foreground.png', size: 1024, background: null, radius: 0, markScale: 1.06 },
  { file: 'resources/icon-background.png', size: 1024, background: BLACK, radius: 0, markScale: 0 }
];

// Android launch screen: the full logo, one artwork per mode.
// `splash-logo*` is for Android 12+, which crops to a circle two thirds of the
// image wide, so the 2:1 logo is kept small enough to sit inside it.
const SPLASH = [
  { mode: 'light', suffix: '', background: '#F5F5F3' },
  { mode: 'dark', suffix: '-dark', background: BLACK }
];

async function splashScreens(sharp) {
  for (const { mode, suffix, background } of SPLASH) {
    const art = readFileSync(`src/assets/brand/tally-${mode}.svg`);
    const logo = (width) => sharp(art, { density: 600 }).resize({ width }).png().toBuffer();
    const canvas = (size, bg) => sharp({ create: { width: size, height: size, channels: 4, background: bg } });
    await canvas(2732, background)
      .composite([{ input: await logo(1100), gravity: 'center' }])
      .png()
      .toFile(`resources/splash${suffix}.png`);
    await canvas(1024, { r: 0, g: 0, b: 0, alpha: 0 })
      .composite([{ input: await logo(600), gravity: 'center' }])
      .png()
      .toFile(`resources/splash-logo${suffix}.png`);
  }
}

// Android vector drawables: drawn by the phone at its own resolution, so the
// launcher icon and the Android 12+ launch logo are always sharp.
const vector = (dp, dpH, vw, vh, body) =>
  `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="${dp}dp" android:height="${dpH}dp"
    android:viewportWidth="${vw}" android:viewportHeight="${vh}">
${body}
</vector>
`;
const shape = (fill, d) => `    <path android:fillColor="${fill}" android:pathData="${d}" />`;
const box = (x, y, w, h) => `M${x},${y}h${w}v${h}h${-w}z`;

// The launcher shows the middle two thirds of the 108dp layer; 0.92 makes the
// mark fill that circle without clipping the tips of the orange stroke.
const LAUNCHER_SCALE = 0.92;

function launcherForeground() {
  const bars = [[376, 92], [515, 89], [651, 88], [787, 91]].map(([x, w]) => shape(WHITE, box(x, 316, w, 611)));
  const stroke = shape(ORANGE, 'M248,702L1006,374V474L248,801Z');
  const group = `    <group android:pivotX="${CENTER}" android:pivotY="${CENTER}" android:scaleX="${LAUNCHER_SCALE}" android:scaleY="${LAUNCHER_SCALE}">
${[...bars, stroke].join('\n')}
    </group>`;
  return vector(108, 108, BOX, BOX, group);
}

/** The 200x100 logo lockup as a vector, centred in the 288dp launch icon area. */
function splashLogo(mode) {
  const art = readFileSync(`src/assets/brand/tally-${mode}.svg`, 'utf8');
  const fills = Object.fromEntries([...art.matchAll(/\.(st\d+)\{fill:(#[0-9A-Fa-f]{6});\}/g)].map((m) => [m[1], m[2]]));
  const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  const shapes = [...art.matchAll(/<(path|rect|polygon)\b[^>]*>/g)].map(([tag, kind]) => {
    let d;
    if (kind === 'path') d = attr(tag, 'd');
    else if (kind === 'rect') d = box(...['x', 'y', 'width', 'height'].map((n) => Number(attr(tag, n))));
    else d = `M${attr(tag, 'points').trim().split(/\s+/).join(' L')}Z`;
    return shape(fills[attr(tag, 'class')] ?? BLACK, d.replace(/\s+/g, ' ').trim());
  });
  // 326 units across 288dp keeps the logo inside Android's 192dp circle.
  const body = `    <group android:translateX="63.4" android:translateY="113">
${shapes.join('\n')}
    </group>`;
  return vector(288, 288, 326, 326, body);
}

function androidVectors() {
  mkdirSync('resources/android', { recursive: true });
  writeFileSync('resources/android/ic_tally_foreground.xml', launcherForeground());
  writeFileSync('resources/android/splash_logo.xml', splashLogo('light'));
  writeFileSync('resources/android/splash_logo_dark.xml', splashLogo('dark'));
}

async function main() {
  androidVectors();
  let sharp;
  try {
    ({ default: sharp } = await import('sharp'));
  } catch (err) {
    console.warn('[icons] sharp is not available, keeping the existing icons:', err?.message ?? err);
    return;
  }

  for (const job of JOBS) {
    const svg = drawing(job);
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    mkdirSync(dirname(job.file), { recursive: true });
    writeFileSync(job.file, png);
  }
  await splashScreens(sharp);
  console.log(`[icons] generated ${JOBS.length + SPLASH.length * 2} images`);
}

main().catch((err) => {
  console.warn('[icons] icon generation failed, keeping the existing icons:', err?.message ?? err);
});
