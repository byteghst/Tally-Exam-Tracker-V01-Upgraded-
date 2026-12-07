import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';

interface ProgressBarProps {
  value: number;
  className?: string;
  /** Material 3 Expressive wavy indicator: the filled part ripples along its length. */
  wavy?: boolean;
}

const WAVELENGTH = 24;
const AMPLITUDE = 3;
const STROKE = 4;

function wavePath(width: number): string {
  // A sine wave from x = 0 to width (+ one wavelength so it can slide without a gap).
  const mid = 7;
  const end = width + WAVELENGTH;
  let d = `M0 ${mid}`;
  for (let x = 0; x < end; x += WAVELENGTH) {
    d += ` q${WAVELENGTH / 4} ${-AMPLITUDE * 2} ${WAVELENGTH / 2} 0 t${WAVELENGTH / 2} 0`;
  }
  return d;
}

function Wavy({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setW(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pct = Math.min(100, Math.max(0, value));
  const active = (w * pct) / 100;
  const gap = pct > 0 && pct < 100 ? 6 : 0;

  return (
    <div
      ref={ref}
      className={clsx('h-3.5 w-full', className)}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {w > 0 && (
        <svg width={w} height={14} className="block overflow-visible">
          <defs>
            <clipPath id="wavy-clip">
              <rect x="0" y="0" width={Math.max(0, active)} height="14" style={{ transition: 'width 700ms var(--ease-spatial)' }} />
            </clipPath>
          </defs>
          {/* track */}
          <line
            x1={Math.min(w, active + gap)}
            x2={w}
            y1="7"
            y2="7"
            strokeWidth={STROKE}
            strokeLinecap="round"
            className="stroke-secondary-container"
          />
          {/* wave */}
          <g clipPath="url(#wavy-clip)">
            <path
              d={wavePath(w)}
              fill="none"
              strokeWidth={STROKE}
              strokeLinecap="round"
              className="stroke-accent"
              style={{ animation: pct > 0 ? 'wave-slide 1.1s linear infinite' : undefined }}
            />
          </g>
        </svg>
      )}
    </div>
  );
}

export function ProgressBar({ value, className, wavy }: ProgressBarProps) {
  if (wavy) return <Wavy value={value} className={className} />;
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={clsx('h-2 w-full overflow-hidden rounded-full bg-secondary-container', className)}>
      <div
        className="h-full rounded-full bg-accent transition-[width] duration-700 ease-spatial"
        style={{ width: `${clamped}%` }}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 56,
  strokeWidth = 6,
  label
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="stroke-secondary-container"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="stroke-accent transition-[stroke-dashoffset] duration-700 ease-spatial"
          fill="none"
        />
      </svg>
      <span className="absolute font-numeric text-label-lg tabular-nums text-ink">{label ?? `${Math.round(clamped)}%`}</span>
    </div>
  );
}
