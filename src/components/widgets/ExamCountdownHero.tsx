import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { TallyStrokes } from '@/components/ui/TallyStrokes';
import { LiveCountdown } from '@/components/ui/LiveCountdown';
import { Rise } from '@/components/motion/Reveal';
import { maskUp } from '@/lib/motion';
import { useCountUp } from '@/hooks/useCountUp';
import { useNow } from '@/hooks/useNow';
import { daysBetween, todayISO, formatDate } from '@/lib/dates';
import { remainingParts, targetTime } from '@/lib/countdown';
import { formatTime12 } from '@/lib/deadlineFormat';
import type { Exam } from '@/types';

interface ExamCountdownHeroProps {
  exam?: Exam;
  onAddExam: () => void;
}

export function ExamCountdownHero({ exam, onAddExam }: ExamCountdownHeroProps) {
  const now = useNow();

  // With a start time, the big number counts whole 24-hour days actually left, so it
  // always agrees with the live clock below it (14 hours left is 0 days, not 1).
  // Without a start time, it falls back to calendar days.
  const calendarDays = exam ? Math.max(daysBetween(todayISO(), exam.date), 0) : 0;
  const days = exam?.startTime
    ? remainingParts(targetTime(exam.date, exam.startTime), now).days
    : calendarDays;
  const isToday = exam ? daysBetween(todayISO(), exam.date) <= 0 : false;
  const animatedDays = useCountUp(days, 1400);

  if (!exam) {
    return (
      <Rise>
        <GlassCard className="p-4">
          <p className="text-sm font-semibold text-ink-muted">Next exam</p>
          <p className="mt-3 font-serif text-[1.5rem] leading-[1.12] text-ink">Nothing ahead.</p>
          <p className="mt-2 max-w-xs text-sm text-ink-muted">Exams you add will show up here with a live countdown.</p>
          <Button size="sm" variant="secondary" className="mt-3" onClick={onAddExam}>
            Add exam
          </Button>
        </GlassCard>
      </Rise>
    );
  }

  const hasScore = exam.mcqCorrect !== undefined || exam.manualScoreOverride !== undefined;
  const label = days > 1 ? 'Days to go' : days === 1 ? 'Day to go' : isToday ? 'Today' : 'Less than a day to go';

  return (
    <Rise>
      <article className="sheet-paper p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink-muted">Next exam</p>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold capitalize text-ink">{exam.type}</span>
        </div>

        <h2 className="mt-2 font-serif text-[1.35rem] leading-[1.25] text-ink">{exam.name}</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {formatDate(exam.date)}
          {exam.startTime ? ` at ${formatTime12(exam.startTime)}` : ''}
        </p>

        <div className="mt-3 flex items-end gap-2.5">
          <motion.p variants={maskUp} className="font-serif text-[3.75rem] leading-[0.8] text-accent">
            {animatedDays}
          </motion.p>
          <p className="font-hand text-2xl leading-none text-ink">{label.toLowerCase()}</p>
        </div>
        <TallyStrokes value={days} className="mt-3" />

        {exam.startTime && (
          <LiveCountdown
            target={targetTime(exam.date, exam.startTime)}
            variant="block"
            pastLabel="Started"
            pastSuffix=" ago"
            className="mt-3"
          />
        )}

        {hasScore && <p className="mt-3 text-xs text-ink-muted">A result is already recorded for this exam.</p>}

        <Link
          to={`/exams/${exam.id}`}
          className="group mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-control bg-accent text-sm font-semibold leading-snug text-accent-on shadow-key active:translate-y-[3px] active:shadow-none"
        >
          Open exam
          <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </article>
    </Rise>
  );
}
