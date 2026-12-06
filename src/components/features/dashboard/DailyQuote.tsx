import { useEffect, useState } from 'react';
import { ArrowUpRight, ImageDown } from 'lucide-react';
import { Rise } from '@/components/motion/Reveal';
import { fetchLatestQuote, type LatestQuote } from '@/lib/quotes/api';
import { useQuoteStore } from '@/store/quoteStore';

const CACHE_KEY = 'tally-quote-latest';

/** The last quote seen, kept so the home screen is never empty offline. The photo card is not cached. */
function readCache(): LatestQuote | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? ({ ...(JSON.parse(raw) as LatestQuote), cardUrl: null } as LatestQuote) : null;
  } catch {
    return null;
  }
}

function writeCache(q: LatestQuote): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...q, cardUrl: null }));
  } catch {
    /* storage blocked: the quote still shows this session */
  }
}

/** Longer quotes get a slightly smaller size so they always sit comfortably. */
function sizeFor(text: string): string {
  if (text.length > 220) return 'text-[1.5rem] leading-[1.25]';
  if (text.length > 140) return 'text-[1.8rem] leading-[1.2]';
  if (text.length > 70) return 'text-[2.2rem] leading-[1.15]';
  return 'text-[2.7rem] leading-[1.1]';
}

/**
 * Quote of the day, front and centre on the dashboard: a dark, calm panel with the
 * quote set large in the editorial serif and the author beneath a short rule.
 * Tapping it opens the popup with the photo card and the download button.
 */
export function DailyQuote() {
  const [quote, setQuote] = useState<LatestQuote | null>(readCache);
  const [loaded, setLoaded] = useState(false);
  const openLatest = useQuoteStore((s) => s.openLatest);

  useEffect(() => {
    let cancelled = false;
    fetchLatestQuote()
      .then((q) => {
        if (cancelled || !q) return;
        setQuote(q);
        writeCache(q);
      })
      .catch(() => {
        /* offline or a hiccup: keep showing the cached quote */
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!quote) {
    return (
      <Rise>
        <div className="rounded-card bg-ink/[0.06] p-6">
          <p className="eyebrow">Quote of the day</p>
          <p className="mt-4 font-serif text-3xl italic leading-tight text-ink-muted">
            {loaded ? 'Today\u2019s quote will appear here.' : '\u00a0'}
          </p>
        </div>
      </Rise>
    );
  }

  const day = new Date(quote.sentAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

  return (
    <Rise>
      <button
        type="button"
        onClick={() => void openLatest()}
        aria-label={`Quote of the day by ${quote.author}. Open`}
        className="group relative block w-full overflow-hidden rounded-card bg-ink p-6 text-left shadow-raise transition-transform duration-150 active:scale-[0.99]"
      >
        {/* the oversized opening mark, a quiet watermark behind the text */}
        <span
          aria-hidden
          className="pointer-events-none absolute -left-1 -top-6 select-none font-serif text-[9rem] leading-none text-accent/40"
        >
          &ldquo;
        </span>

        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-surface/55">
              Quote of the day
            </p>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-surface/40">{day}</p>
          </div>

          <p className={`mt-9 font-serif italic tracking-tight text-surface ${sizeFor(quote.quote)}`}>
            {quote.quote}
          </p>

          <div className="mt-7 flex items-center gap-3">
            <span className="h-px w-8 bg-accent" />
            <p className="min-w-0 flex-1 truncate text-sm font-semibold tracking-wide text-surface/80">
              {quote.author}
            </p>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-surface/60 transition-colors group-hover:text-surface">
              {quote.cardUrl ? (
                <>
                  <ImageDown size={15} /> Card
                </>
              ) : (
                <ArrowUpRight size={16} />
              )}
            </span>
          </div>
        </div>
      </button>
    </Rise>
  );
}
