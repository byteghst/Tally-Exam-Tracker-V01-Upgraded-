import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { ThemeProvider } from './ThemeProvider';
import { setupServiceWorker } from './setupServiceWorker';
import { initAccent } from './lib/accent';
import { useAuthStore } from './store/authStore';
import { restoreSnapshots, startSnapshotPersistence } from './lib/snapshotSync';
import { cleanupLegacyLocalData } from './lib/legacyCleanup';
import { AppDownloadPrompt } from './components/features/update/AppDownloadPrompt';
// Bundled fonts (work offline inside the Android app)
// Headlines and numbers, interface text, quotes, margin notes, Bengali.
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/lexend';
import '@fontsource-variable/literata/wght-italic.css';
import '@fontsource-variable/caveat';
import '@fontsource-variable/anek-bangla';
// Bengali: the Latin fonts above have no Bengali letters, so anything typed in
// Bengali falls through to Tiro Bangla (see the font stacks in tailwind.config.ts).
import '@fontsource/tiro-bangla/400.css';
import './styles/globals.css';
import './styles/legacy-type.css';

cleanupLegacyLocalData();
initAccent();
setupServiceWorker();
useAuthStore.getState().init();

// init() reads the login saved on the device synchronously, so the last saved
// copy of the lists can be in place before the first screen is drawn — the app
// opens with data even with no connection.
const savedUserId = useAuthStore.getState().user?.id;
if (savedUserId) restoreSnapshots(savedUserId);
startSnapshotPersistence();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
      <AppDownloadPrompt />
    </ThemeProvider>
  </StrictMode>
);
