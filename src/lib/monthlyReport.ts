import { calculateScore } from '@/lib/scoring';
import { compareText } from '@/lib/sort';
import type { Exam, ExamType } from '@/types';

export interface ReportExam {
  id: string;
  name: string;
  date: string; // ISO yyyy-mm-dd
  type: ExamType;
  percentage: number;
  finalScore: number;
  totalMarks: number;
  accuracy: number | null;
}

export interface MonthlyReport {
  year: number;
  /** 0-11 */
  month: number;
  /** "September 2026" */
  label: string;
  /** "August" — the month used for the comparisons */
  prevLabel: string;
  daysInMonth: number;
  exams: {
    /** exams in the month that have a recorded result, oldest first */
    items: ReportExam[];
    count: number;
    average: number | null;
    best: ReportExam | null;
    lowest: ReportExam | null;
    previousAverage: number | null;
    /** average minus previous month's average, in percentage points */
    change: number | null;
    byType: { type: ExamType; count: number; average: number }[];
    /** exams in the month with no result recorded (upcoming or missed) */
    unscored: number;
  };
  isEmpty: boolean;
}

const pad = (n: number) => String(n).padStart(2, '0');
const monthKey = (year: number, month: number) => `${year}-${pad(month + 1)}`;
const round1 = (n: number) => Math.round(n * 10) / 10;

function scoreExam(e: Exam): ReportExam | null {
  const score = calculateScore({
    mcqCount: e.mcqCount,
    mcqMarksEach: e.mcqMarksEach,
    writtenCount: e.writtenCount,
    writtenMarksEach: e.writtenMarksEach,
    negativeMarkPerWrong: e.negativeMarkPerWrong,
    mcqCorrect: e.mcqCorrect,
    mcqWrong: e.mcqWrong,
    mcqUnanswered: e.mcqUnanswered,
    writtenMarksObtained: e.writtenMarksObtained,
    manualScore: e.manualScoreOverride
  });
  if (score.percentage === null) return null;
  return {
    id: e.id,
    name: e.name,
    date: e.date,
    type: e.type,
    percentage: score.percentage,
    finalScore: score.finalScore,
    totalMarks: score.totalMarks,
    accuracy: score.accuracy
  };
}

function averageOf(items: { percentage: number }[]): number | null {
  if (items.length === 0) return null;
  return round1(items.reduce((sum, i) => sum + i.percentage, 0) / items.length);
}

export interface MonthlyReportInput {
  exams: Exam[];
  year: number;
  /** 0-11 */
  month: number;
}

export function computeMonthlyReport({ exams, year, month }: MonthlyReportInput): MonthlyReport {
  const key = monthKey(year, month);
  const prev = new Date(year, month - 1, 1);
  const prevKey = monthKey(prev.getFullYear(), prev.getMonth());
  const monthDate = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // ---- Exams ----
  const monthExams = exams.filter((e) => (e.date ?? '').startsWith(key));
  const items = monthExams
    .map(scoreExam)
    .filter((x): x is ReportExam => x !== null)
    .sort((a, b) => compareText(a.date, b.date));
  const average = averageOf(items);
  const previousItems = exams
    .filter((e) => (e.date ?? '').startsWith(prevKey))
    .map(scoreExam)
    .filter((x): x is ReportExam => x !== null);
  const previousAverage = averageOf(previousItems);
  const best = items.reduce<ReportExam | null>((b, x) => (b === null || x.percentage > b.percentage ? x : b), null);
  const lowest = items.reduce<ReportExam | null>((b, x) => (b === null || x.percentage < b.percentage ? x : b), null);
  const unscored = monthExams.length - items.length;
  const byType = (['daily', 'weekly', 'monthly'] as ExamType[])
    .map((type) => {
      const group = items.filter((i) => i.type === type);
      return { type, count: group.length, average: averageOf(group) ?? 0 };
    })
    .filter((g) => g.count > 0);

  return {
    year,
    month,
    label: monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    prevLabel: prev.toLocaleDateString('en-US', { month: 'long' }),
    daysInMonth,
    exams: {
      items,
      count: items.length,
      average,
      best,
      lowest,
      previousAverage,
      change: average !== null && previousAverage !== null ? round1(average - previousAverage) : null,
      byType,
      unscored
    },
    isEmpty: items.length === 0
  };
}

/** The oldest month that has any data, so the report can't be paged back into emptiness. */
export function earliestReportMonth(exams: Exam[]): { year: number; month: number } {
  const now = new Date();
  let min = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  for (const e of exams) {
    if (!e.date) continue;
    const parsed = new Date(e.date + 'T00:00:00');
    if (Number.isNaN(parsed.getTime())) continue;
    const t = new Date(parsed.getFullYear(), parsed.getMonth(), 1).getTime();
    if (t < min) min = t;
  }
  const d = new Date(min);
  return { year: d.getFullYear(), month: d.getMonth() };
}
