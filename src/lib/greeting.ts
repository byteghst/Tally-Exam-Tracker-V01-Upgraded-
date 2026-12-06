import type { Exam } from '@/types';
import { todayISO } from '@/lib/dates';

export interface GreetingSummary {
  timeGreeting: string; // "Good morning" / "Good afternoon" / "Good evening"
  headline: string;
}

interface GreetingInput {
  exams: Exam[];
  hour?: number; // injectable for tests; defaults to current local hour
}

export function computeGreetingSummary({ exams, hour }: GreetingInput): GreetingSummary {
  const h = hour ?? new Date().getHours();
  const timeGreeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  if (exams.length === 0) {
    return { timeGreeting, headline: "Let's get your first exam in." };
  }

  const today = todayISO();
  const examsToday = exams.filter((e) => e.status === 'upcoming' && e.date === today);

  if (examsToday.length > 0) {
    return {
      timeGreeting,
      headline: examsToday.length === 1 ? 'You have an exam today.' : `You have ${examsToday.length} exams today.`
    };
  }

  return { timeGreeting, headline: 'No exam today.' };
}
