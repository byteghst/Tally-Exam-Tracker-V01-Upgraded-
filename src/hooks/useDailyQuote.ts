import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useQuoteStore } from '@/store/quoteStore';

/** Shows today's quote once, the first time the app is opened (or returned to) that day. */
export function useDailyQuote(): void {
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (!userId) return;
    void useQuoteStore.getState().showOncePerDay();
    const onVisible = () => {
      if (document.visibilityState === 'visible') void useQuoteStore.getState().showOncePerDay();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [userId]);
}
