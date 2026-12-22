import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { Fab } from '@/components/ui/Fab';
import { GlassCard } from '@/components/ui/GlassCard';
import { LiveCountdown } from '@/components/ui/LiveCountdown';
import { PageHeader } from '@/components/ui/PageHeader';
import { PageLoader } from '@/components/ui/PageLoader';
import { Rise, Stagger } from '@/components/motion/Reveal';
import { ExamForm } from '@/components/features/exams/ExamForm';
import { useExamStore } from '@/store/examStore';
import { useOpenAddFromNavState } from '@/hooks/useOpenAddFromNavState';
import { isFirstLoad } from '@/lib/firstLoad';
import { calculateScore } from '@/lib/scoring';
import { describeCountdown, formatDate, isPast, parseISODate } from '@/lib/dates';
import { targetTime } from '@/lib/countdown';
import { formatTime12 } from '@/lib/deadlineFormat';
import { sortExamsByDateTime } from '@/lib/examSort';
import type { Exam, ExamType } from '@/types';

const FILTERS: Array<{ label: string; value: ExamType | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' }
];

// One colour per exam type, used for the small dot on each row.
const TYPE_DOT: Record<ExamType, string> = {
  daily: 'bg-accent',
  weekly: 'bg-saffron',
  monthly: 'bg-forest'
};

/** /exams/daily, /exams/weekly, /exams/monthly pre-select the matching filter
 *  and lock the type when adding a new exam from that view; /exams shows everything. */
function filterFromPath(pathname: string): ExamType | 'all' {
  if (pathname.endsWith('/daily')) return 'daily';
  if (pathname.endsWith('/weekly')) return 'weekly';
  if (pathname.endsWith('/monthly')) return 'monthly';
  return 'all';
}

/** The exam coming up next, with a live clock to its start time. */
function NextExamBanner({ exam }: { exam: Exam }) {
  const target = exam.startTime ? targetTime(exam.date, exam.startTime) : null;
  return (
    <Rise>
      <Link to={`/exams/${exam.id}`} className="block">
        <GlassCard interactive className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink-muted">Next exam</p>
            <p className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold capitalize text-ink">{exam.type}</p>
          </div>
          <p className="mt-2 font-serif text-[1.5rem] leading-[1.25] text-ink">{exam.name}</p>
          <p className="mt-1 text-sm text-ink-muted">
            {formatDate(exam.date)}
            {exam.startTime ? ` at ${formatTime12(exam.startTime)}` : ''}
          </p>
          {target !== null ? (
            <LiveCountdown target={target} variant="block" pastLabel="Started" pastSuffix=" ago" className="mt-4" />
          ) : (
            <p className="mt-3 font-hand text-3xl text-accent">{describeCountdown(exam.date)}</p>
          )}
        </GlassCard>
      </Link>
    </Rise>
  );
}

export function Exams() {
  const { exams, hydrate } = useExamStore();
  const firstLoad = useExamStore(isFirstLoad);
  const location = useLocation();
  const [filter, setFilter] = useState<ExamType | 'all'>(() => filterFromPath(location.pathname));
  const [formOpen, setFormOpen] = useState(false);

  useOpenAddFromNavState(() => setFormOpen(true));

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setFilter(filterFromPath(location.pathname));
  }, [location.pathname]);

  const filtered = sortExamsByDateTime(filter === 'all' ? exams : exams.filter((e) => e.type === filter));
  const nextExam = sortExamsByDateTime(exams.filter((e) => e.status === 'upcoming' && !isPast(e.date)))[0];
  const addDefaultType: ExamType = filter === 'all' ? 'daily' : filter;
  const countOf = (value: ExamType | 'all') => (value === 'all' ? exams.length : exams.filter((e) => e.type === value).length);

  return (
    <Stagger className="space-y-5 py-5" stagger={0.05}>
      <PageHeader title="Exams" note={`${exams.length} on record`} />

      {nextExam && <NextExamBanner exam={nextExam} />}

      <Rise className="relative flex border-b border-border">
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-px left-0 h-[3px] px-2 transition-transform duration-200 ease-out"
          style={{
            width: `${100 / FILTERS.length}%`,
            transform: `translateX(${FILTERS.findIndex((f) => f.value === filter) * 100}%)`
          }}
        >
          <span className="block h-full rounded-full bg-accent" />
        </span>
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={clsx(
                'relative flex min-w-0 flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-colors',
                active ? 'text-ink' : 'text-ink-muted hover:text-ink'
              )}
            >
              <span>{f.label}</span>
              <span className="text-xs tabular-nums text-ink-faint">{countOf(f.value)}</span>
            </button>
          );
        })}
      </Rise>

      {filtered.length === 0 ? (
        firstLoad ? (
          <PageLoader label="Loading exams" />
        ) : (
          <Rise>
            <p className="font-serif text-[2.25rem] leading-[1.12] text-ink">No exams yet.</p>
            <p className="mt-3 max-w-xs text-ink-muted">Your exam history will appear here once you add your first exam.</p>
            <Button className="mt-5" onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" /> Add your first exam
            </Button>
          </Rise>
        )
      ) : (
        <ul className="sheet-paper ruled overflow-hidden">
          {filtered.map((exam) => {
            const score = calculateScore({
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
            const date = parseISODate(exam.date);
            const completed = exam.status === 'completed';
            return (
              <Rise as="li" key={exam.id}>
                <Link to={`/exams/${exam.id}`} className=" flex items-center gap-3 px-4 py-4">
                  <div className="w-11 shrink-0 text-center">
                    <p className="font-serif text-[1.5rem] leading-none text-ink">{date.getDate()}</p>
                    <p className="mt-1 text-xs text-ink-muted">{date.toLocaleDateString(undefined, { month: 'short' })}</p>
                  </div>

                  <div className="min-w-0 flex-1 border-l-2 border-l-danger/50 pl-3">
                    <p className="line-clamp-2 text-base font-semibold leading-snug text-ink">{exam.name}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs capitalize text-ink-muted">
                      <span className={clsx('h-2 w-2 rounded-full', TYPE_DOT[exam.type])} />
                      {exam.type}
                      {!completed && `, ${exam.status}`}
                      {exam.startTime && `, ${formatTime12(exam.startTime)}`}
                    </p>
                    {exam.status === 'upcoming' && exam.startTime && (
                      <p className="mt-1 text-xs font-medium text-accent">
                        <LiveCountdown
                          target={targetTime(exam.date, exam.startTime)}
                          futureSuffix=" to go"
                          pastPrefix="Started"
                          pastSuffix=" ago"
                        />
                      </p>
                    )}
                  </div>

                  {completed && (
                    <div className="shrink-0 text-right">
                      <p className="font-serif text-[1.5rem] leading-[1.25] text-danger">
                        {score.percentage !== null ? `${Math.round(score.percentage)}%` : '—'}
                      </p>
                      <p className="text-xs tabular-nums text-ink-muted">
                        {score.finalScore} / {score.totalMarks}
                        {score.isManualOverride && ' (manual)'}
                      </p>
                    </div>
                  )}
                </Link>
              </Rise>
            );
          })}
        </ul>
      )}

      <Fab icon={<Plus size={24} />} label="Add exam" onClick={() => setFormOpen(true)} />

      <ExamForm open={formOpen} onClose={() => setFormOpen(false)} defaultType={addDefaultType} />
    </Stagger>
  );
}
