import { useLayoutEffect, useRef } from 'react';
import { timeGreeting } from '@/lib/greeting';
import { Rise } from '@/components/motion/Reveal';

const MAX_PX = 26;

/** The greeting and name, always on one line: the type shrinks until it fits. */
export function DashboardGreeting({ userName }: { userName?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const text = `${timeGreeting()}${userName ? `, ${userName.trim()}` : ''}`;
  const dateLine = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = `${MAX_PX}px`;
      // scrollWidth is the full one-line width; a little room is left for rounding.
      if (el.scrollWidth > el.clientWidth) {
        el.style.fontSize = `${Math.floor((MAX_PX * el.clientWidth * 10) / el.scrollWidth) / 10}px`;
      }
    };
    fit();
    void document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [text]);

  return (
    <header className="min-w-0 max-w-full">
      <Rise>
        <p className="font-hand text-xl leading-none text-ink-muted">{dateLine}</p>
      </Rise>
      <h1 ref={ref} className="mt-1.5 overflow-hidden whitespace-nowrap font-serif leading-[1.3] text-ink">
        {text}
      </h1>
    </header>
  );
}
