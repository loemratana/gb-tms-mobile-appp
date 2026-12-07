import { useCanGoBack, useRouter, useSegments } from "expo-router";

/**
 * `router.back` when there is a screen to return to, otherwise undefined — pass it straight to a
 * header's `onBack` so the back button only shows when it can work.
 *
 * A tab's own screen never gets one: switching tabs leaves history behind, so "can go back" is true
 * there, but the tab bar is how people move between tabs (and Android's system back still works).
 *
 * Uses `useCanGoBack()` (reactive, re-renders on every navigation change) rather than
 * `router.canGoBack()`, which is a one-off read: tab screens stay mounted, so the one-off value went
 * stale and the button only appeared after something else (e.g. a pull-to-refresh) re-rendered.
 */
export function useBackAction(): (() => void) | undefined {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const segments = useSegments() as string[];
  const isTabRoot = segments.includes("(tabs)");
  return canGoBack && !isTabRoot ? router.back : undefined;
}
