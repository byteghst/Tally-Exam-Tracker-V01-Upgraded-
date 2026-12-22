import { useEffect, useState } from 'react';

// A tiny playable OMR sheet: it fills itself in on load, then visitors can tap.
const OPTIONS = ['ক', 'খ', 'গ', 'ঘ'];
const KEY = [1, 2, 0, 3];
const DEMO = [1, 2, 0, 2];
const EMPTY: (number | null)[] = KEY.map(() => null);

export function OmrHero() {
  const [picks, setPicks] = useState(EMPTY);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPicks(DEMO);
      return;
    }
    const timers = DEMO.map((choice, q) =>
      window.setTimeout(() => setPicks((p) => p.map((v, i) => (i === q ? choice : v))), 500 + q * 420)
    );
    return () => timers.forEach(window.clearTimeout);
  }, [auto]);

  const right = picks.filter((v, i) => v === KEY[i]).length;
  const wrong = picks.filter((v, i) => v !== null && v !== KEY[i]).length;
  const score = right - wrong * 0.25;

  const pick = (q: number, o: number) => {
    setAuto(false);
    setPicks((p) => p.map((v, i) => (i === q ? o : v)));
  };

  return (
    <div className="relative order-first mx-auto w-full max-w-[21rem] lg:order-none lg:max-w-[26rem]">
      <div aria-hidden className="absolute inset-0 rotate-3 rounded-sheet bg-accent" />
      <div className="relative -rotate-1 rounded-sheet border-2 border-ink bg-surface-raised p-4 text-left sm:p-6">
        <div className="flex items-end justify-between gap-3 border-b-2 border-dashed border-border pb-3">
          <p className="text-sm font-semibold text-ink-muted">Tap a bubble to answer</p>
          <p className="font-numeric text-4xl font-bold tabular-nums lg:text-5xl" aria-live="polite">
            {score.toFixed(2)}
            <span className="text-lg text-ink-faint">/{KEY.length}</span>
          </p>
        </div>

        <ol className="mt-2">
          {KEY.map((answer, q) => {
            const chosen = picks[q];
            return (
              <li key={q} className="flex items-center justify-between py-1 lg:py-2">
                <span className="w-6 font-numeric text-lg font-bold">{q + 1}</span>
                {OPTIONS.map((label, o) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => pick(q, o)}
                    aria-pressed={chosen === o}
                    aria-label={`Question ${q + 1}, option ${label}`}
                    className={`grid h-10 w-10 place-items-center rounded-full border-2 text-base font-semibold transition duration-200 active:scale-90 lg:h-11 lg:w-11 ${
                      chosen === o
                        ? o === answer
                          ? 'scale-105 border-ink bg-ink text-surface'
                          : 'scale-105 border-accent bg-accent text-accent-on'
                        : 'border-border text-ink-muted hover:border-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
                <span aria-hidden className="w-5 text-right text-lg font-bold">
                  {chosen === null ? '' : chosen === answer ? '✓' : <span className="text-accent">✗</span>}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-2 flex justify-between border-t-2 border-dashed border-border pt-3 text-sm font-semibold">
          <span>{right} right</span>
          <span className="text-accent">{wrong} wrong, −0.25 each</span>
        </div>
      </div>
    </div>
  );
}
