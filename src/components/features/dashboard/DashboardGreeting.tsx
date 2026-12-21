import { computeGreetingSummary } from '@/lib/greeting';
import { Rise, SplitWords } from '@/components/motion/Reveal';
import type { Exam } from '@/types';

interface DashboardGreetingProps {
  userName?: string;
  exams: Exam[];
}

export function DashboardGreeting({ userName, exams }: DashboardGreetingProps) {
  const { timeGreeting, headline } = computeGreetingSummary({ exams });
  const dateLine = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <header className="min-w-0 max-w-full">
      <Rise>
        <p className="font-hand text-2xl leading-none text-ink-muted">{dateLine}</p>
      </Rise>
      <h1 className="mt-2 max-w-full break-words font-serif text-[clamp(2.25rem,9.5vw,4.25rem)] leading-[1.02] text-ink">
        <SplitWords text={`${timeGreeting}${userName ? `, ${userName}` : ''}.`} />
      </h1>
      <Rise as="p" className="mt-3 max-w-md break-words text-base leading-relaxed text-ink-muted">
        {headline}
      </Rise>
    </header>
  );
}
