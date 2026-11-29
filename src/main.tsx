import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MutationCache, QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { isAxiosError } from 'axios';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { PatientAuthProvider } from './context/PatientAuthContext';
import { ThemeProvider } from './context/ThemeContext';
import App from './App';
import { Toaster, toast } from './components/ui/Toast';
import { parseApiError } from './utils/errors';
import './index.css';

declare module '@tanstack/react-query' {
  interface Register {
    /** `silentError: true` on a mutation skips the automatic error toast (the caller shows its own message). */
    mutationMeta: { silentError?: boolean };
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

const queryClient = new QueryClient({
  // Every failed save/delete/action raises an error toast, so the message is seen wherever the user has scrolled.
  mutationCache: new MutationCache({
    onError: (error, _vars, _ctx, mutation) => {
      if (mutation.meta?.silentError) return;
      const { message, fieldErrors } = parseApiError(error);
      const firstField = Object.values(fieldErrors)[0];
      if (firstField) toast.error(firstField, { title: 'Please check the form' });
      else toast.error(message, { title: "Couldn't complete that" });
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      // Must be at least the persisted maxAge, or restored data would be garbage-collected straight away.
      gcTime: DAY_MS,
      // Retry transient failures only; never retry client errors (4xx).
      retry: (failureCount, error) => {
        if (isAxiosError(error) && error.response && error.response.status < 500) return false;
        return failureCount < 2;
      },
    },
  },
});

// Public data also refreshes when the visitor returns to the tab, but only once it's stale (older than its staleTime,
// 5 min for most), so tab-switching within that window sends no requests.
queryClient.setQueryDefaults(['public'], { refetchOnWindowFocus: true });

/**
 * Public website data (site settings, pages, treatments + offers, doctors, specialties, testimonials, gallery) is saved
 * in localStorage, so a return visit renders instantly from it while React Query refreshes it in the background.
 * Never saved: patient/admin data and slot availability. Each deploy (new build id) starts with a fresh cache.
 */
const persister = createSyncStoragePersister({ storage: window.localStorage, key: 'fdc-public-cache', throttleTime: 2000 });
const persistOptions = {
  persister,
  maxAge: DAY_MS,
  buster: __APP_BUILD_ID__,
  dehydrateOptions: {
    shouldDehydrateQuery: (query: { queryKey: readonly unknown[]; state: { status: string } }) =>
      query.state.status === 'success' &&
      query.queryKey[0] === 'public' &&
      // Live data stays live: slot availability and whether online payment is switched on.
      query.queryKey[1] !== 'availability' &&
      query.queryKey[1] !== 'payments',
  },
};

// index.html ships default link-preview tags for crawlers; in the browser each page renders its own via <Seo>.
document.querySelectorAll('head [data-seo]').forEach((el) => el.remove());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <BrowserRouter>
        <ThemeProvider>
          {/* reducedMotion="user": all Motion animations respect the OS "reduce motion" setting. */}
          <MotionConfig reducedMotion="user">
            <AuthProvider>
              <PatientAuthProvider>
                <App />
                <Toaster />
              </PatientAuthProvider>
            </AuthProvider>
          </MotionConfig>
        </ThemeProvider>
      </BrowserRouter>
    </PersistQueryClientProvider>
  </StrictMode>,
);
