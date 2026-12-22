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
  if (text.length > 220) return 'text-[1.15rem] leading-[1.6]';
  if (text.length > 100) return 'text-[1.35rem] leading-[1.55]';
  return 'text-[1.65rem] leading-[1.5]';
}

/**
 * Quote of the day, front and centre on the dashboard: a tertiary-container
 * panel with the quote set large in the headline voice and the author beneath
 * a short rounded bar. Tapping it opens the popup with the photo card and the
 * download button.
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
        <div className="border-l-4 border-l-danger py-1 pl-4">
          <p className="text-sm font-semibold text-ink-muted">Quote of the day</p>
          <p className="mt-2 font-quote text-lg italic text-ink-muted">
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
        className="group block w-full border-l-4 border-l-danger py-1 pl-4 text-left"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-semibold text-ink-muted">Quote of the day</span>
          <span className="font-hand text-xl text-ink-muted">{day}</span>
        </span>
        <span className={`mt-2 block font-quote italic text-ink ${sizeFor(quote.quote)}`}>
          <span className="marker">{quote.quote}</span>
        </span>
        <span className="mt-2 flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-sm text-ink-muted">{quote.author}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent">
            {quote.cardUrl ? (
              <>
                <ImageDown size={15} /> Card
              </>
            ) : (
              <ArrowUpRight size={16} />
            )}
          </span>
        </span>
      </button>
    </Rise>
  );
}
