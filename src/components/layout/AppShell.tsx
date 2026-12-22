import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { MotionConfig } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { ToastStack } from './ToastStack';
import { PageTransition } from './PageTransition';
import { OfflineBanner } from './OfflineBanner';
import { SyncIndicator } from './SyncIndicator';
import { UpdatePrompt } from '@/components/features/update/UpdatePrompt';
import { QuotePopup } from '@/components/features/quotes/QuotePopup';
import { JummaPopup } from '@/components/features/prayer/JummaPopup';
import { TallyLoader } from '@/components/ui/TallyLoader';
import { useAuthStore } from '@/store/authStore';
import { useExamStore } from '@/store/examStore';
import { useExamConfigStore } from '@/store/examConfigStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useDeadlineStore } from '@/store/deadlineStore';
import { useNotificationSync } from '@/hooks/useNotificationSync';
import { useQuoteStore } from '@/store/quoteStore';
import { useReconnectSync } from '@/hooks/useReconnectSync';
import { loadOutboxCount } from '@/lib/outbox';

export function AppShell() {
  const { session, initializing, user } = useAuthStore();
  const { pathname } = useLocation();

  const examStore = useExamStore();
  const configStore = useExamConfigStore();
  const settingsStore = useSettingsStore();
  const deadlineStore = useDeadlineStore();

  useNotificationSync();
  // Daily quote: shows today's quote by itself, once a day, on open or when the app comes back to the front.
  useEffect(() => {
    if (!user) return;
    const check = () => {
      if (document.visibilityState === 'visible') void useQuoteStore.getState().checkForNew();
    };
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, [user?.id]);
  // Send offline changes and re-read everything from the account when the connection comes back.
  useReconnectSync(Boolean(user));

  // Hydrate everything once signed in, and subscribe to realtime so any
  // change made on another device (or the web app, if this is the
  // Capacitor build, or vice versa) shows up here immediately. Tear the
  // subscriptions down on sign-out so a later sign-in starts clean.
  useEffect(() => {
    if (!user) return;
    // Changes made offline in an earlier session are sent by the hydrate calls below.
    loadOutboxCount(user.id);
    examStore.hydrate();
    configStore.hydrate();
    settingsStore.hydrate();
    deadlineStore.hydrate();
    examStore.subscribe();
    configStore.subscribe();
    settingsStore.subscribe();
    deadlineStore.subscribe();

    return () => {
      examStore.unsubscribe();
      configStore.unsubscribe();
      settingsStore.unsubscribe();
      deadlineStore.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (initializing) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface">
        <TallyLoader size={120} />
      </div>
    );
  }

  if (!session) {
    // A first visit to the website gets the introduction page. The Android app
    // and the installed web app open straight on sign-in.
    const installed = Capacitor.isNativePlatform() || window.matchMedia('(display-mode: standalone)').matches;
    return <Navigate to={pathname === '/' && !installed ? '/welcome' : '/login'} replace />;
  }

  return (
    // reducedMotion="user": if the phone's "remove animations" setting is on,
    // movement-based animation is skipped everywhere.
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-surface text-ink">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <main className="mx-auto max-w-6xl px-5 pb-32 pt-safe-top md:px-10 md:pb-10">
            <OfflineBanner />
            <PageTransition>
              <Outlet />
            </PageTransition>
          </main>
        </div>
        <BottomNav />
        <ToastStack />
        <SyncIndicator />
        <UpdatePrompt />
        <QuotePopup />
        <JummaPopup />
      </div>
    </MotionConfig>
  );
}
