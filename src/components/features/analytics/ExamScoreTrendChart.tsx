import { useEffect, useRef, useState } from 'react';
import { Share2, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { GlassCard } from '@/components/ui/GlassCard';
import { EmptyState } from '@/components/ui/Badge';
import { computeExamTrendPoints } from '@/lib/examTrend';
import { useChartColors } from '@/lib/chartTheme';
import { formatDate } from '@/lib/dates';
import { ShareableExamCard } from './ShareableExamCard';
import type { Exam } from '@/types';

interface DotProps {
  cx?: number;
  cy?: number;
  index?: number;
}

// Horizontal room given to each exam. Once the exams no longer fit in the
// card, the chart scrolls sideways instead of squeezing the points together.
const POINT_WIDTH = 64;
const CHART_HEIGHT = 260;
const X_AXIS_HEIGHT = 36;
const Y_AXIS_WIDTH = 44;

export function ExamScoreTrendChart({ exams }: { exams: Exam[] }) {
  const [shareOpen, setShareOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const points = computeExamTrendPoints(exams);
  const c = useChartColors();

  // Start scrolled to the newest exam, which is the one people care about.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [points.length]);

  const sel = selected !== null && selected < points.length ? selected : null;
  const selectedPoint = sel !== null ? points[sel] : null;

  // Highest and lowest exam (first one if several tie). They get their own
  // marker and label on the line, so the extremes are obvious at a glance.
  let highIndex = -1;
  let lowIndex = -1;
  points.forEach((p, i) => {
    if (highIndex === -1 || p.percentage > points[highIndex].percentage) highIndex = i;
    if (lowIndex === -1 || p.percentage < points[lowIndex].percentage) lowIndex = i;
  });
  const hasSpread = points.length >= 2 && highIndex !== lowIndex;
  const high = hasSpread ? points[highIndex] : null;
  const low = hasSpread ? points[lowIndex] : null;

  function renderDot(props: DotProps) {
    const { cx, cy, index } = props;
    if (cx === undefined || cy === undefined || index === undefined) return <g key={`dot-${index}`} />;

    const isHigh = hasSpread && index === highIndex;
    const isLow = hasSpread && index === lowIndex;
    const isSelected = index === sel;
    const color = isHigh ? c.forest : isLow ? c.rose : c.accent;
    const value = points[index].percentage;
    const anchor = index >= points.length * 0.75 ? 'end' : index <= points.length * 0.15 ? 'start' : 'middle';

    return (
      <g
        key={`dot-${index}`}
        style={{ cursor: 'pointer' }}
        onClick={() => setSelected(isSelected ? null : index)}
      >
        {/* generous invisible hit area so dots are easy to tap */}
        <circle cx={cx} cy={cy} r={18} fill="transparent" pointerEvents="all" />
        {(isHigh || isLow) && <circle cx={cx} cy={cy} r={11} fill={color} opacity={0.18} />}
        {isSelected && (
          <circle cx={cx} cy={cy} r={13} fill="none" stroke={color} strokeWidth={2} opacity={0.9} />
        )}
        <circle
          cx={cx}
          cy={cy}
          r={isHigh || isLow || isSelected ? 6 : 3.5}
          fill={color}
          stroke={c.surface}
          strokeWidth={isHigh || isLow || isSelected ? 2 : 0}
        />
        {(isHigh || isLow) && (
          <text
            x={cx}
            y={isHigh ? cy - 18 : cy + 28}
            textAnchor={anchor}
            fontSize={12}
            fontWeight={700}
            fill={color}
          >
            {isHigh ? 'High' : 'Low'} {value}%
          </text>
        )}
        {isSelected && !isHigh && !isLow && (
          <text x={cx} y={cy - 18} textAnchor={anchor} fontSize={12} fontWeight={700} fill={color}>
            {value}%
          </text>
        )}
      </g>
    );
  }

  return (
    <GlassCard className="p-4">
      <div className="mb-1 flex items-center justify-between">
        <p className="eyebrow">Exam score trend</p>
        {points.length >= 2 && (
          <button
            onClick={() => setShareOpen(true)}
            className="flex items-center gap-1.5 rounded-control px-2 py-1 text-xs font-semibold text-accent hover:bg-accent/10"
          >
            <Share2 size={14} />
            Share
          </button>
        )}
      </div>

      {points.length < 2 ? (
        <EmptyState
          title="Not enough data yet"
          description="Add a couple more completed exams with total marks set to see a trend line."
          icon={TrendingUp}
        />
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-faint">
            X-axis: exam date (chronological) · Y-axis: score as a percentage · Tap a dot for its result
          </p>

          <div className="flex">
            {/* Fixed score axis, so it stays visible while the chart scrolls. */}
            <div className="shrink-0" style={{ width: Y_AXIS_WIDTH + 4 }}>
              <LineChart
                width={Y_AXIS_WIDTH + 4}
                height={CHART_HEIGHT}
                data={points}
                margin={{ top: 26, right: 0, left: 4, bottom: 20 }}
              >
                <XAxis dataKey="label" height={X_AXIS_HEIGHT} tick={false} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[0, 100]}
                  stroke={c.faint}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={Y_AXIS_WIDTH}
                  label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', fill: c.faint, fontSize: 11 }}
                />
              </LineChart>
            </div>

            {/* Sideways-scrolling plot area. */}
            <div
              ref={scrollRef}
              className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain"
              style={{ scrollbarWidth: 'thin', WebkitOverflowScrolling: 'touch' }}
            >
              <div style={{ width: points.length * POINT_WIDTH, minWidth: '100%' }}>
                <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
                  <LineChart data={points} margin={{ top: 26, right: 28, left: 8, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="2 4" stroke={c.border} vertical={false} />
                    <XAxis
                      dataKey="label"
                      stroke={c.faint}
                      fontSize={12}
                      tickLine={false}
                      interval={0}
                      height={X_AXIS_HEIGHT}
                    />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip
                      formatter={(value: number) => [`${value}%`, 'Score']}
                      labelFormatter={(_: unknown, payload: unknown) => {
                        const items = payload as Array<{ payload?: { name?: string } }> | undefined;
                        return items?.[0]?.payload?.name ?? '';
                      }}
                      contentStyle={{
                        background: c.surface,
                        border: `1px solid ${c.border}`,
                        borderRadius: 8,
                        fontSize: 12,
                        color: c.ink
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="percentage"
                      stroke={c.accent}
                      strokeWidth={2.5}
                      dot={renderDot}
                      activeDot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="mt-2 rounded-control border border-border px-3 py-2.5">
            {selectedPoint ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{selectedPoint.name}</p>
                  <p className="text-xs text-ink-muted">{formatDate(selectedPoint.date)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-serif text-3xl leading-none tracking-tight text-accent">
                    {selectedPoint.percentage}%
                  </p>
                  <button
                    onClick={() => setSelected(null)}
                    className="rounded-control px-2 py-1 text-xs font-semibold text-ink-muted hover:bg-accent/10"
                  >
                    Clear
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-faint">Tap any dot to see that exam's result here and on the graph.</p>
            )}
          </div>

          {high && low && (
            <div className="mt-3 grid grid-cols-2 divide-x divide-border border-t border-border pt-3">
              <Extreme label="Highest" color={c.forest} percentage={high.percentage} name={high.name} date={high.date} />
              <Extreme
                label="Lowest"
                color={c.rose}
                percentage={low.percentage}
                name={low.name}
                date={low.date}
                className="pl-4"
              />
            </div>
          )}
        </>
      )}

      <ShareableExamCard open={shareOpen} onClose={() => setShareOpen(false)} points={points} />
    </GlassCard>
  );
}

function Extreme({
  label,
  color,
  percentage,
  name,
  date,
  className
}: {
  label: string;
  color: string;
  percentage: number;
  name: string;
  date: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-faint">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        {label}
      </p>
      <p className="mt-1 font-serif text-4xl leading-none tracking-tight" style={{ color }}>
        {percentage}%
      </p>
      <p className="mt-1 truncate text-xs text-ink-muted">
        {name} · {formatDate(date)}
      </p>
    </div>
  );
}
