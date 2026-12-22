import { X } from 'lucide-react';
import { PopupFrame } from '@/components/ui/Popup';
import { Button } from '@/components/ui/Button';
import { useQuoteStore } from '@/store/quoteStore';

/** The daily quote popup, mounted once in the app shell. */
export function QuotePopup() {
  const { open, loading, quote, error, close, openToday } = useQuoteStore();

  return (
    <PopupFrame open={open} onClose={close} labelledBy="quote-popup-title">
      <div className="px-5 pb-5 pt-5">
        <div className="flex items-center justify-between">
          <p id="quote-popup-title" className="eyebrow">
            Quote of the day
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full text-ink-muted transition-colors hover:bg-ink/5"
          >
            <X size={18} />
          </button>
        </div>

        {loading && <p className="py-14 text-center text-sm text-ink-muted">Loading…</p>}

        {!loading && error && (
          <div className="py-10 text-center">
            <p className="text-sm text-ink-muted">
              {error === 'offline'
                ? "You're offline. Connect to the internet to see the quote."
                : "Couldn't load the quote."}
            </p>
            <Button size="sm" variant="secondary" className="mt-4" onClick={() => void openToday()}>
              Try again
            </Button>
          </div>
        )}

        {!loading && !error && !quote && (
          <p className="py-14 text-center text-sm text-ink-muted">No quote yet. Check back soon.</p>
        )}

        {!loading && !error && quote && (
          <div className="mt-4 px-1 pb-2 pt-2">
            <p className="font-serif text-[1.75rem] leading-snug tracking-tight text-ink">
              &ldquo;{quote.quote}&rdquo;
            </p>
            <p className="eyebrow mt-5">&mdash; {quote.author}</p>
          </div>
        )}
      </div>
    </PopupFrame>
  );
}
