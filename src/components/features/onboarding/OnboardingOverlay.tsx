import { useState } from 'react';
import { FileSpreadsheet, SlidersHorizontal, CalendarDays, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PopupFrame } from '@/components/ui/Popup';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useSettingsStore } from '@/store/settingsStore';

const HIGHLIGHTS = [
  {
    icon: SlidersHorizontal,
    title: 'Exam configs',
    body: 'Set your MCQ and written scoring once, then reuse it for daily, weekly and monthly exams.'
  },
  {
    icon: FileSpreadsheet,
    title: 'Exams',
    body: 'Pick a config and type in your result. Tally does the maths for you.'
  },
  {
    icon: CalendarDays,
    title: 'Calendar and deadlines',
    body: 'See every exam on one calendar and count down to what is due next.'
  },
  {
    icon: RefreshCw,
    title: 'Always in sync',
    body: 'Your entries follow you to every device you are signed in on.'
  }
];

/** Lets the closing animation play before the "seen" flag is saved (which removes this popup). */
const CLOSE_MS = 340;

export function OnboardingOverlay() {
  const { settings, updateSettings, loaded } = useSettingsStore();
  const [closing, setClosing] = useState(false);

  // Wait until the real saved settings are known. Before that, `settings` only
  // holds placeholder defaults (where "intro seen" is false), which is what made
  // this popup appear on every launch even though it had already been dismissed.
  if (!loaded || settings.onboardingCompleted) return null;

  function finish() {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => updateSettings({ onboardingCompleted: true }), CLOSE_MS);
  }

  return (
    <PopupFrame open={!closing} labelledBy="onboarding-title" className="max-w-md sm:max-w-2xl">
      <div className="p-6 sm:p-9">
        <BrandLogo height={52} className="-ml-1" />

        <p className="eyebrow mt-6">A manual-first exam tracker</p>
        <h1
          id="onboarding-title"
          className="mt-2 font-serif text-[2.4rem] leading-[1.05] tracking-tight text-ink sm:text-5xl"
        >
          Every exam, <span className="marker">counted.</span>
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-lg sm:leading-relaxed">
          Welcome to Tally, one clear place for your exams, scores and deadlines.{' '}
          <strong className="font-semibold text-ink">You record every result yourself</strong>, so your progress is
          built on your own numbers, never on AI guesses.
        </p>

        <ul className="mt-6 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
          {HIGHLIGHTS.map((h) => (
            <li
              key={h.title}
              className="flex items-start gap-3.5 rounded-control border border-border bg-ink/[0.03] p-3.5 sm:p-4"
            >
              {/* The tile is the reverse of the surface (black in light mode, white in dark), so the icon always stands out. */}
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ink text-[rgb(var(--accent))]">
                <h.icon size={22} strokeWidth={2.25} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink sm:text-[15px]">{h.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{h.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <Button onClick={finish} size="lg" className="mt-6 w-full sm:mx-auto sm:flex sm:max-w-xs">
          Get started
        </Button>
      </div>
    </PopupFrame>
  );
}
