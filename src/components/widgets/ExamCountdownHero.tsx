import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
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
        <GlassCard className="p-6">
          <p className="eyebrow">Next exam</p>
          <p className="mt-5 font-serif text-display-sm text-ink">Nothing ahead.</p>
          <p className="mt-3 max-w-xs text-ink-muted">Exams you add will show up here with a live countdown.</p>
          <Button size="sm" variant="secondary" className="mt-5" onClick={onAddExam}>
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
      <GlassCard accented className="relative overflow-hidden p-6">
        {/* soft colour blobs: shapes from the tertiary and secondary containers, drifting slowly */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-[42%_58%_55%_45%] bg-tertiary-container opacity-80"
          style={{ animation: 'blob-drift 14s ease-in-out infinite' }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-12 h-52 w-52 rounded-[55%_45%_40%_60%] bg-secondary-container opacity-70"
          style={{ animation: 'blob-drift 18s ease-in-out infinite reverse' }}
        />
        <div className="relative flex items-center justify-between">
          <p className="text-label-lg">Next exam</p>
          <span className="rounded-lg bg-surface/70 px-3 py-1.5 text-label-md capitalize text-ink">
            {exam.type}
          </span>
        </div>

        <div className="relative mt-4 overflow-hidden pb-2">
          <motion.p
            variants={maskUp}
            className="font-serif text-[clamp(6.5rem,38vw,11rem)] font-bold leading-[0.82] tracking-tight text-accent"
          >
            {animatedDays}
          </motion.p>
        </div>

        <div className="relative mt-3 flex items-center gap-2">
          {days === 0 && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />}
          <p className="text-title-md">{label}</p>
        </div>

        {/* Live clock to the exact start time, when the exam has one. */}
        {exam.startTime && (
          <LiveCountdown
            target={targetTime(exam.date, exam.startTime)}
            variant="block"
            pastLabel="Started"
            pastSuffix=" ago"
            className="relative mt-5"
          />
        )}

        <p className="relative mt-5 font-serif text-headline-md">{exam.name}</p>
        <p className="relative mt-1 text-sm opacity-75">
          {formatDate(exam.date)}
          {exam.startTime ? ` · ${formatTime12(exam.startTime)}` : ''}
        </p>

        {hasScore && <p className="relative mt-3 text-xs opacity-70">A result is already recorded for this exam.</p>}

        {/* A real button: solid accent fill, full width, easy to hit with a thumb. */}
        <Link
          to={`/exams/${exam.id}`}
          className="morph state-layer group relative mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-[28px] bg-accent text-title-md text-accent-on active:scale-[0.98] active:rounded-[14px]"
        >
          Open exam
          <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </GlassCard>
    </Rise>
  );
}
