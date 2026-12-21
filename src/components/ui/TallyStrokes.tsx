/**
 * A number drawn the way it is counted on paper: bundles of five, four upright
 * strokes crossed by a fifth. Used for the days left before an exam.
 */
const MAX_DRAWN = 30;

// Slight, fixed irregularities so the strokes look drawn by hand, not ruled.
const LEAN = [
  [1, -1],
  [-0.5, 1],
  [0.8, 0],
  [-1, 0.6]
];

function Bundle({ count }: { count: number }) {
  return (
    <svg width="40" height="34" viewBox="0 0 40 34" className="shrink-0" fill="none" strokeLinecap="round">
      {LEAN.slice(0, Math.min(count, 4)).map(([top, bottom], i) => (
        <path key={i} d={`M${7 + i * 8 + top} 4 L${7 + i * 8 + bottom} 30`} className="stroke-ink" strokeWidth="3" />
      ))}
      {count === 5 && <path d="M2 25 L38 9" className="stroke-danger" strokeWidth="3.5" />}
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
