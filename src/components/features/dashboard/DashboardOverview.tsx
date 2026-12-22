import { Link } from 'react-router-dom';
import { ArrowUpRight, BarChart3, CalendarDays, Layers, Plus } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Rise } from '@/components/motion/Reveal';
import { calculateScore } from '@/lib/scoring';
import { formatDate } from '@/lib/dates';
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

  const recent = results.slice(0, 2);

  return (
    <>
      <Rise>
        <h2 className="mb-2 font-serif text-[1.2rem] leading-[1.3] text-ink">Go to</h2>
        <div className="grid grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={onAddExam}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-control bg-accent text-xs font-semibold text-accent-on shadow-key active:translate-y-[3px] active:shadow-none md:aspect-auto md:h-24"
          >
            <Plus size={22} /> Add exam
          </button>
          {ACTIONS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="sheet-paper flex aspect-square flex-col items-center justify-center gap-1.5 !rounded-control text-xs font-semibold text-ink shadow-key active:translate-y-[3px] active:shadow-none md:aspect-auto md:h-24"
            >
              <Icon size={22} className="text-accent" /> {label}
            </Link>
          ))}
        </div>
      </Rise>

      <Rise>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-serif text-[1.2rem] leading-[1.3] text-ink">Recent results</h2>
          <Link to="/exams" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-muted hover:text-ink">
            All exams <ArrowUpRight size={14} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <GlassCard className="p-4">
            <p className="font-serif text-[1.25rem] leading-[1.2] text-ink">No results yet.</p>
            <p className="mt-2 text-sm text-ink-muted">Record a score on an exam and it will appear here.</p>
          </GlassCard>
        ) : (
          <ul className="sheet-paper ruled overflow-hidden">
            {recent.map((r) => (
              <li key={r.exam.id}>
                <Link to={`/exams/${r.exam.id}`} className=" flex items-center gap-4 px-3.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-snug text-ink">{r.exam.name}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {formatDate(r.exam.date)}, {r.score} of {r.total}
                    </p>
                  </div>
                  {/* the mark, circled in red pen */}
                  <span className="grid h-10 w-12 shrink-0 -rotate-3 place-items-center rounded-[50%] border-2 border-danger font-serif text-sm font-semibold leading-snug text-danger">
                    {r.percentage === null ? '–' : `${Math.round(r.percentage)}%`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Rise>
    </>
  );
}
