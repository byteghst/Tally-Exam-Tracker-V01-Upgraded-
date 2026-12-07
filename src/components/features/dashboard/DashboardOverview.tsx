import { Link } from 'react-router-dom';
import { ArrowUpRight, BarChart3, CalendarDays, Layers, Plus } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Rise } from '@/components/motion/Reveal';
import { calculateScore } from '@/lib/scoring';
import { formatDate, isPast } from '@/lib/dates';
import type { Exam } from '@/types';

interface Props {
  exams: Exam[];
  onAddExam: () => void;
}

interface Result {
  exam: Exam;
  score: number;
  total: number;
  percentage: number | null;
}

function toResult(exam: Exam): Result | null {
  if (exam.mcqCorrect === undefined && exam.manualScoreOverride === undefined) return null;
  const r = calculateScore({
    mcqCount: exam.mcqCount,
    mcqMarksEach: exam.mcqMarksEach,
    writtenCount: exam.writtenCount,
    writtenMarksEach: exam.writtenMarksEach,
    negativeMarkPerWrong: exam.negativeMarkPerWrong,
    mcqCorrect: exam.mcqCorrect,
    mcqWrong: exam.mcqWrong,
    mcqUnanswered: exam.mcqUnanswered,
    writtenMarksObtained: exam.writtenMarksObtained,
    manualScore: exam.manualScoreOverride
  });
  return { exam, score: r.finalScore, total: r.totalMarks, percentage: r.percentage };
}

// Three stat tiles, three palette roles: the Expressive scheme gives each its own hue.
const STAT_TONES = {
  accent: 'bg-accent-soft text-accent-on-soft',
  secondary: 'bg-secondary-container text-secondary-on-container',
  tertiary: 'bg-tertiary-container text-tertiary-on-container'
};

function Stat({
  label,
  value,
  suffix,
  tone
}: {
  label: string;
  value: string;
  suffix?: string;
  tone: keyof typeof STAT_TONES;
}) {
  return (
    <div className={`rounded-[24px] p-4 ${STAT_TONES[tone]}`}>
      <p className="text-label-md opacity-80">{label}</p>
      <p className="mt-3 font-serif text-headline-lg">
        {value}
        {suffix && <span className="ml-0.5 text-title-md opacity-70">{suffix}</span>}
      </p>
    </div>
  );
}

const ACTIONS = [
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/configs', label: 'Configs', icon: Layers }
];

export function DashboardOverview({ exams, onAddExam }: Props) {
  const results = exams
    .map(toResult)
    .filter((r): r is Result => r !== null)
    .sort((a, b) => (a.exam.date < b.exam.date ? 1 : -1));

  const withPct = results.filter((r) => r.percentage !== null);
  const avg = withPct.length
    ? Math.round(withPct.reduce((s, r) => s + (r.percentage as number), 0) / withPct.length)
    : null;
  const best = withPct.length ? Math.round(Math.max(...withPct.map((r) => r.percentage as number))) : null;
  const upcoming = exams.filter((e) => e.status === 'upcoming' && !isPast(e.date)).length;
  const recent = results.slice(0, 4);

  return (
    <>
      <Rise>
        <div className="grid grid-cols-3 gap-3">
          <Stat tone="accent" label="Upcoming" value={String(upcoming)} />
          <Stat tone="secondary" label="Average" value={avg === null ? '–' : String(avg)} suffix={avg === null ? undefined : '%'} />
          <Stat tone="tertiary" label="Best" value={best === null ? '–' : String(best)} suffix={best === null ? undefined : '%'} />
        </div>
      </Rise>

      <Rise>
        <div className="mb-3 flex items-center justify-between">
          <p className="eyebrow">Recent results</p>
          <Link to="/exams" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-muted hover:text-ink">
            All exams <ArrowUpRight size={14} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <GlassCard className="p-5">
            <p className="font-serif text-headline-md text-ink">No results yet.</p>
            <p className="mt-2 text-sm text-ink-muted">Record a score on an exam and it will appear here.</p>
          </GlassCard>
        ) : (
          <GlassCard className="p-2">
            <ul className="space-y-0.5">
              {recent.map((r) => (
                <li key={r.exam.id}>
                  <Link
                    to={`/exams/${r.exam.id}`}
                    className="state-layer block rounded-[22px] px-4 py-3.5"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="min-w-0 truncate text-sm font-semibold text-ink">{r.exam.name}</p>
                      <p className="shrink-0 font-numeric text-sm tabular-nums text-ink">
                        {r.score}
                        <span className="text-ink-faint"> / {r.total}</span>
                      </p>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary-container">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${Math.max(0, Math.min(100, r.percentage ?? 0))}%` }}
                        />
                      </div>
                      <p className="shrink-0 text-xs text-ink-muted">{formatDate(r.exam.date)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </GlassCard>
        )}
      </Rise>

      <Rise>
        <p className="eyebrow mb-3">Quick actions</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onAddExam}
            className="morph state-layer flex h-14 items-center justify-center gap-2 rounded-[28px] bg-accent text-title-sm text-accent-on active:scale-[0.97] active:rounded-[14px]"
          >
            <Plus size={18} /> Add exam
          </button>
          {ACTIONS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="morph state-layer flex h-14 items-center justify-center gap-2 rounded-[28px] bg-secondary-container text-title-sm text-secondary-on-container active:scale-[0.97] active:rounded-[14px]"
            >
              <Icon size={18} /> {label}
            </Link>
          ))}
        </div>
      </Rise>
    </>
  );
}
