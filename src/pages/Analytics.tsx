import { useEffect, useMemo, useState } from 'react';
import { BarChart3, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageLoader } from '@/components/ui/PageLoader';
import { Rise, Stagger } from '@/components/motion/Reveal';
import { ExamScoreTrendChart } from '@/components/features/analytics/ExamScoreTrendChart';
import { MonthlyReportSheet } from '@/components/features/analytics/MonthlyReportSheet';
import { useExamStore } from '@/store/examStore';
import { isFirstLoad } from '@/lib/firstLoad';
import { calculateScore } from '@/lib/scoring';
import { useCountUp } from '@/hooks/useCountUp';

export function Analytics() {
  const { exams, hydrate: hydrateExams } = useExamStore();
  const examsFirstLoad = useExamStore(isFirstLoad);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    hydrateExams();
  }, [hydrateExams]);

  const completedExams = exams.filter((e) => e.status === 'completed');

  const avgPercentage = useMemo(() => {
    if (completedExams.length === 0) return null;
    const values = completedExams
      .map(
        (e) =>
          calculateScore({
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
          }).percentage
      )
      .filter((p): p is number => p !== null);
    if (values.length === 0) return null;
    return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
  }, [completedExams]);

  if (completedExams.length === 0) {
    return (
      <Stagger className="space-y-8 py-8">
        <Rise as="header">
          <p className="eyebrow">Insights</p>
          <h1 className="mt-3 font-serif text-6xl leading-[0.9] tracking-tight text-ink">Analytics</h1>
        </Rise>
        {examsFirstLoad ? (
          <PageLoader label="Loading analytics" />
        ) : (
          <Rise>
            <EmptyState
              title="Not enough data yet"
              description="Analytics build up automatically from the exam results you record. Nothing is estimated."
              icon={BarChart3}
            />
          </Rise>
        )}
      </Stagger>
    );
  }

  return (
    <Stagger className="space-y-8 py-8">
      <Rise as="header">
        <p className="eyebrow">Insights</p>
        <h1 className="mt-3 font-serif text-6xl leading-[0.9] tracking-tight text-ink">Analytics</h1>
      </Rise>

      <Rise>
        <GlassCard className="flex items-center gap-4 p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
            <FileText size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-ink">Monthly report</p>
            <p className="text-sm text-ink-muted">Download a detailed breakdown of any month.</p>
          </div>
          <Button size="sm" onClick={() => setReportOpen(true)}>
            Open
          </Button>
        </GlassCard>
      </Rise>

      <Rise className="grid grid-cols-2 gap-3">
        <Metric label="Total exams" value={exams.length} />
        <Metric label="Average" value={avgPercentage} suffix="%" />
      </Rise>

      <Rise>
        <ExamScoreTrendChart exams={completedExams} />
      </Rise>

      <MonthlyReportSheet open={reportOpen} onClose={() => setReportOpen(false)} />
    </Stagger>
  );
}

function Metric({ label, value, suffix }: { label: string; value: number | null; suffix?: string }) {
  const animated = useCountUp(value ?? 0, 900, suffix === '%' ? 1 : 0);
  return (
    <GlassCard className="p-4">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-serif text-5xl leading-none tracking-tight text-ink">
        {value === null ? '—' : `${animated}${suffix ?? ''}`}
      </p>
    </GlassCard>
  );
}
