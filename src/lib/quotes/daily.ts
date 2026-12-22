import { supabase } from '@/lib/supabase/client';
import { todayISO } from '@/lib/dates';

/** The quote of one calendar day. */
export interface DailyQuote {
  quote: string;
  author: string;
  /** yyyy-mm-dd, on this device's clock */
  date: string;
}

const CACHE_KEY = 'tally-quote-today';
const SEEN_KEY = 'tally-quote-seen-date';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: the quote is simply fetched again */
  }
}

/** Whole days since 1970 for a yyyy-mm-dd date, so the pick moves on by one each day. */
export function dayNumber(iso: string): number {
  return Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
}

/** Today's quote from the library. Cached for the day, so it also works offline afterwards. */
export async function fetchTodayQuote(): Promise<DailyQuote | null> {
  const date = todayISO();
  const cached = read(CACHE_KEY);
  if (cached) {
    try {
      const q = JSON.parse(cached) as DailyQuote;
      if (q.date === date) return q;
    } catch {
      /* broken cache: fetch again */
    }
  }

  const { count, error: countError } = await supabase
    .from('quote_library')
    .select('id', { count: 'exact', head: true });
  if (countError) throw countError;
  if (!count) return null;

  const index = dayNumber(date) % count;
  const { data, error } = await supabase
    .from('quote_library')
    .select('quote, author')
    .order('id')
    .range(index, index);
  if (error) throw error;
  if (!data?.[0]) return null;

  const q: DailyQuote = { quote: data[0].quote as string, author: data[0].author as string, date };
  write(CACHE_KEY, JSON.stringify(q));
  return q;
}

export function hasSeenToday(): boolean {
  return read(SEEN_KEY) === todayISO();
}

export function markSeenToday(): void {
  write(SEEN_KEY, todayISO());
}
