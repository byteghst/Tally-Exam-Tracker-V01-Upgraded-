import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { PopupFrame } from '@/components/ui/Popup';
import { Button } from '@/components/ui/Button';
import { useQuoteStore } from '@/store/quoteStore';
import { useUIStore } from '@/store/uiStore';
import { saveImage } from '@/lib/quotes/save';
import { drawQuoteCard } from '@/lib/shareCard/drawQuoteCard';

/**
 * The daily quote popup, mounted once in the app shell. The app draws the card
 * itself from today's quote and offers it for download.
 */
export function QuotePopup() {
  const { open, loading, quote, error, close, openToday } = useQuoteStore();
  const pushToast = useUIStore((s) => s.pushToast);
  const [card, setCard] = useState<{ url: string; date: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!quote) return;
    let cancelled = false;
    let url: string | null = null;
    setCard(null);
    setFailed(false);
    drawQuoteCard(quote)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setCard({ url, date: quote.date });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [quote]);

  async function handleDownload() {
    if (!card) return;
    setSaving(true);
    try {
      const where = await saveImage(card.url, `tally-quote-${card.date}.png`);
      pushToast(where === 'device' ? 'Saved to Documents on your device' : 'Image downloaded');
    } catch {
      pushToast("Couldn't save the image. Please try again.", undefined, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <PopupFrame open={open} onClose={close} labelledBy="quote-popup-title">
      <div className="p-4">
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
          <div className="mt-3">
            {failed ? (
              <div className="px-1 py-2">
                <p className="font-quote text-xl italic leading-relaxed text-ink">&ldquo;{quote.quote}&rdquo;</p>
                <p className="eyebrow mt-4">&mdash; {quote.author}</p>
              </div>
            ) : (
              <>
                <div className="mx-auto aspect-[4/5] max-h-[60vh] overflow-hidden rounded-card bg-[#0A0A0A]">
                  {card && (
                    <img src={card.url} alt={`${quote.quote} — ${quote.author}`} className="h-full w-full object-contain" />
                  )}
                </div>
                <Button className="mt-3 w-full" onClick={handleDownload} loading={saving} disabled={!card}>
                  {!saving && <Download size={18} />}
                  Download card
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </PopupFrame>
  );
}
