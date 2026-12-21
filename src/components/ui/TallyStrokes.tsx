/**
 * A number drawn the way it is counted on paper: bundles of five, four upright
 * strokes crossed by a diagonal fifth. Used for the days left before an exam.
 */
const MAX_DRAWN = 30;

// Same geometry as the app logo (TallyMark): square-ended bars, one flat orange slash.
const BARS = [[376, 92], [515, 89], [651, 88], [787, 91]] as const;

function Bundle({ count }: { count: number }) {
  return (
    <svg width="44" height="36" viewBox="236 304 782 635" className="shrink-0" aria-hidden focusable="false">
      {BARS.slice(0, Math.min(count, 4)).map(([x, width]) => (
        <rect key={x} x={x} y={316} width={width} height={611} className="fill-ink" />
      ))}
      {count === 5 && <polygon points="248,702 1006,374 1006,474 248,801" fill="#FE5018" />}
    </svg>
  );
}

export function TallyStrokes({ value, className }: { value: number; className?: string }) {
  const drawn = Math.min(Math.max(value, 0), MAX_DRAWN);
  if (drawn === 0) return null;
  const bundles = Array.from({ length: Math.ceil(drawn / 5) }, (_, i) => Math.min(5, drawn - i * 5));
  return (
    <div role="img" aria-label={`${value} tally strokes`} className={`flex flex-wrap items-center gap-2 ${className ?? ''}`}>
      {bundles.map((count, i) => (
        <Bundle key={i} count={count} />
      ))}
      {value > MAX_DRAWN && <span className="font-hand text-2xl text-ink-muted">+{value - MAX_DRAWN} more</span>}
    </div>
  );
}
