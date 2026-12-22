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

function Stat({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="px-3 py-4 text-center">
      <p className="font-serif text-[2.25rem] leading-none text-ink">
        {value}
        {suffix && <span className="text-base font-semibold leading-snug text-ink-muted">{suffix}</span>}
      </p>
      <p className="mt-2 text-xs font-semibold !font-normal text-ink-muted">{label}</p>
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
        <div className="sheet-paper grid grid-cols-3 divide-x divide-border">
          <Stat label="Upcoming" value={String(upcoming)} />
          <Stat label="Average" value={avg === null ? '–' : String(avg)} suffix={avg === null ? undefined : '%'} />
          <Stat label="Best" value={best === null ? '–' : String(best)} suffix={best === null ? undefined : '%'} />
        </div>
      </Rise>

      <Rise>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-[1.375rem] leading-[1.3] text-ink">Recent results</h2>
          <Link to="/exams" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-muted hover:text-ink">
            All exams <ArrowUpRight size={14} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <GlassCard className="p-5">
            <p className="font-serif text-[1.75rem] leading-[1.2] text-ink">No results yet.</p>
            <p className="mt-2 text-sm text-ink-muted">Record a score on an exam and it will appear here.</p>
          </GlassCard>
        ) : (
          <ul className="sheet-paper ruled overflow-hidden">
            {recent.map((r) => (
              <li key={r.exam.id}>
                <Link to={`/exams/${r.exam.id}`} className=" flex items-center gap-4 px-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-snug text-ink">{r.exam.name}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {formatDate(r.exam.date)}, {r.score} of {r.total}
                    </p>
                  </div>
                  {/* the mark, circled in red pen */}
                  <span className="grid h-12 w-14 shrink-0 -rotate-3 place-items-center rounded-[50%] border-2 border-danger font-serif text-base font-semibold leading-snug text-danger">
                    {r.percentage === null ? '–' : `${Math.round(r.percentage)}%`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Rise>

      <Rise>
        <h2 className="mb-3 font-serif text-[1.375rem] leading-[1.3] text-ink">Go to</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onAddExam}
            className="flex h-14 items-center justify-center gap-2 rounded-control bg-accent text-sm font-semibold leading-snug text-accent-on shadow-key active:translate-y-[3px] active:shadow-none"
          >
            <Plus size={18} /> Add exam
          </button>
          {ACTIONS.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="sheet-paper  flex h-14 items-center justify-center gap-2 text-sm font-semibold leading-snug text-ink">
              <Icon size={18} className="text-accent" /> {label}
            </Link>
          ))}
        </div>
      </Rise>
    </>
  );
}
