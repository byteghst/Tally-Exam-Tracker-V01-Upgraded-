import { LOGO_ASPECT, loadBrandLogo } from './brandLogo';
import { parseISODate } from '@/lib/dates';
import type { DailyQuote } from '@/lib/quotes/daily';

/** 4:5 portrait. */
const W = 1080;
const H = 1350;
const PAD = 96;

const FONT_QUOTE = "'Literata Variable', 'Tiro Bangla', Georgia, serif";
const FONT_UI = "'Lexend Variable', 'Anek Bangla Variable', 'Tiro Bangla', system-ui, sans-serif";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the day's quote as a black, orange and white picture and returns it as a PNG. */
export async function drawQuoteCard({ quote, author, date }: DailyQuote): Promise<Blob> {
  try {
    const sample = `${quote} ${author} Tally 0123456789`;
    await Promise.all(
      [`italic 500 72px 'Literata Variable'`, `600 36px 'Lexend Variable'`, `400 72px 'Tiro Bangla'`].map((f) =>
        document.fonts.load(f, sample)
      )
    );
  } catch {
    /* draw with the fallback font */
  }
  const logo = await loadBrandLogo('dark');

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');

  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W, 0, 0, W, 0, 900);
  glow.addColorStop(0, 'rgba(255, 80, 25, 0.38)');
  glow.addColorStop(1, 'rgba(255, 80, 25, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#2C2C2A';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  if (logo) ctx.drawImage(logo, PAD - 20, PAD - 10, 80 * LOGO_ASPECT, 80);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#AAAAA6';
  ctx.font = `500 30px ${FONT_UI}`;
  const day = parseISODate(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  ctx.fillText(day, W - PAD, PAD + 42);

  // Largest size at which the whole quote fits the middle of the card.
  const maxWidth = W - PAD * 2;
  let size = 86;
  let lines: string[] = [];
  for (; size >= 36; size -= 4) {
    ctx.font = `italic 500 ${size}px ${FONT_QUOTE}`;
    lines = wrap(ctx, quote, maxWidth);
    if (lines.length * size * 1.45 <= 720) break;
  }
  // Even out the lines, so a single word is never left alone on the last one.
  for (let width = maxWidth - 20; width > maxWidth * 0.6; width -= 20) {
    const narrower = wrap(ctx, quote, width);
    if (narrower.length !== lines.length) break;
    lines = narrower;
  }
  const lineHeight = size * 1.45;
  const top = (H - lines.length * lineHeight) / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FF5019';
  ctx.font = `700 220px ${FONT_QUOTE}`;
  ctx.fillText('\u201C', PAD - 8, top);

  ctx.fillStyle = '#FAFAF8';
  ctx.font = `italic 500 ${size}px ${FONT_QUOTE}`;
  lines.forEach((l, i) => ctx.fillText(l, PAD, top + size + i * lineHeight));

  const authorY = top + lines.length * lineHeight + 80;
  ctx.fillStyle = '#FF5019';
  ctx.fillRect(PAD, authorY - 14, 72, 6);
  ctx.fillStyle = '#FAFAF8';
  ctx.font = `600 36px ${FONT_UI}`;
  ctx.fillText(author, PAD + 96, authorY);

  ctx.fillStyle = '#767672';
  ctx.font = `500 28px ${FONT_UI}`;
  ctx.fillText('Quote of the day', PAD, H - PAD);
  ctx.textAlign = 'right';
  ctx.fillText('Tally', W - PAD, H - PAD);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not make the card'))), 'image/png')
  );
}
