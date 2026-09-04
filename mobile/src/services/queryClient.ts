import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      // Money data can change from outside the app's own UI (the Android
      // notification auto-capture headless task writes transactions directly
      // to the backend, with no React tree around to invalidate a query
      // cache). Always treat data as stale so returning to the app — wired
      // to trigger a refetch in App.tsx via the AppState focus manager below
      // — reliably shows the latest numbers instead of a stale snapshot.
      staleTime: 0,
    },
  },
});
