import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { GlassCard } from '@/components/ui/GlassCard';
import type { Exam, ExamType } from '@/types';

interface DayAgendaProps {
  exams: Exam[];
}

const TYPE_DOT: Record<ExamType, string> = {
  daily: 'bg-accent',
  weekly: 'bg-saffron',
  monthly: 'bg-forest'
};

export function DayAgenda({ exams }: DayAgendaProps) {
  if (exams.length === 0) {
    return (
      <GlassCard className="p-5">
        <p className="font-serif text-4xl leading-none tracking-tight text-ink">Nothing on this day.</p>
        <p className="mt-3 text-sm text-ink-muted">Exams for the selected date will show up here.</p>
      </GlassCard>
    );
  }

  return (
    <ul className="space-y-2">
      {exams.map((exam) => (
        <li key={exam.id}>
          <Link
            to={`/exams/${exam.id}`}
            className="group flex items-center gap-3 rounded-card bg-surface-raised px-3 py-3 shadow-soft transition-shadow hover:shadow-raise"
          >
            <span className={clsx('h-2.5 w-2.5 shrink-0 rounded-full', TYPE_DOT[exam.type])} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base text-ink">{exam.name}</p>
              <p className="text-xs capitalize text-ink-muted">{exam.type} exam</p>
            </div>
            <ChevronRight
              size={18}
              className="shrink-0 text-ink-faint transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
