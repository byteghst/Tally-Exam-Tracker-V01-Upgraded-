import { useEffect, useState } from 'react';
import { ExamForm } from '@/components/features/exams/ExamForm';
import { DashboardGreeting } from '@/components/features/dashboard/DashboardGreeting';
import { DailyQuote } from '@/components/features/dashboard/DailyQuote';
import { DashboardOverview } from '@/components/features/dashboard/DashboardOverview';
import { ExamCountdownHero } from '@/components/widgets/ExamCountdownHero';
import { PrayerFab } from '@/components/widgets/PrayerFab';
import { PageLoader } from '@/components/ui/PageLoader';
import { Stagger } from '@/components/motion/Reveal';
import { useExamStore } from '@/store/examStore';
import { useSettingsStore } from '@/store/settingsStore';
import { usePrayerStore } from '@/store/prayerStore';
import { isFirstLoad } from '@/lib/firstLoad';
import { isPast } from '@/lib/dates';
import { sortExamsByDateTime } from '@/lib/examSort';

export function Dashboard() {
  const { exams, hydrate: hydrateExams } = useExamStore();
  const examsFirstLoad = useExamStore(isFirstLoad);
  const { settings } = useSettingsStore();
  const prayerEnabled = usePrayerStore((s) => s.enabled);

  const [examFormOpen, setExamFormOpen] = useState(false);

  useEffect(() => {
    hydrateExams();
  }, [hydrateExams]);

  // Includes an exam that is today, so its live countdown shows on exam day.
  const nextExam = sortExamsByDateTime(exams.filter((e) => e.status === 'upcoming' && !isPast(e.date)))[0];

  const compact = settings.density === 'compact';

  return (
    // Everything below reveals one block after another (see components/motion).
    <Stagger className={compact ? 'space-y-6 py-4' : 'space-y-8 py-8'}>
      <DashboardGreeting userName={settings.userName} exams={exams} />

      {/* The quote of the day sits right under the greeting, the first thing you read. */}
      <DailyQuote />

      {/* While the very first read is still running, the loader stands in so the
          "add an exam" prompt doesn't flash before the exams arrive. */}
      {!nextExam && examsFirstLoad ? (
        <PageLoader label="Loading exams" />
      ) : (
        <ExamCountdownHero exam={nextExam} onAddExam={() => setExamFormOpen(true)} />
      )}

      <DashboardOverview exams={exams} onAddExam={() => setExamFormOpen(true)} />

      <ExamForm open={examFormOpen} onClose={() => setExamFormOpen(false)} />

      {/* Prayer times: a floating button with the current prayer, opening a popup.
          It draws itself into document.body, so it is not part of this layout. */}
      {prayerEnabled && <PrayerFab />}
    </Stagger>
  );
}
