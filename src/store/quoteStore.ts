import { create } from 'zustand';
import { fetchTodayQuote, hasSeenToday, markSeenToday, type DailyQuote } from '@/lib/quotes/daily';

interface QuoteStore {
  open: boolean;
  loading: boolean;
  quote: DailyQuote | null;
  /** 'offline' | 'failed' when today's quote could not be fetched, otherwise null */
  error: 'offline' | 'failed' | null;
  /** Opens the popup with today's quote (Settings button, "Try again"). */
  openToday: () => Promise<void>;
  /** Opens the popup by itself, once a day. */
  checkForNew: () => Promise<void>;
  close: () => void;
}

export const useQuoteStore = create<QuoteStore>((set, get) => ({
  open: false,
  loading: false,
  quote: null,
  error: null,

  openToday: async () => {
    set({ open: true, loading: true, error: null });
    try {
      const quote = await fetchTodayQuote();
      set({ quote, loading: false });
      if (quote) markSeenToday();
    } catch {
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      set({ loading: false, error: offline ? 'offline' : 'failed' });
    }
  },

  checkForNew: async () => {
    if (get().open || hasSeenToday()) return;
    try {
      const quote = await fetchTodayQuote();
      if (!quote || get().open || hasSeenToday()) return;
      markSeenToday();
      set({ open: true, loading: false, quote, error: null });
    } catch {
      /* a missed check is harmless; the next launch tries again */
    }
  },

  close: () => set({ open: false })
}));
