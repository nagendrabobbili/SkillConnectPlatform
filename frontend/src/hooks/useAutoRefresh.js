import { useEffect, useRef } from 'react';

/**
 * Periodically invokes a silent refresh callback while the browser tab is visible,
 * and triggers an immediate refresh whenever the user returns to the tab.
 *
 * Designed so open modals and form inputs are never reset or flickered.
 */
export function useAutoRefresh(callback, intervalMs = 12000, enabled = true) {
  const callbackRef = useRef(callback);
  const inFlightRef = useRef(false);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return undefined;

    async function runRefresh() {
      if (inFlightRef.current) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      inFlightRef.current = true;
      try {
        await callbackRef.current();
      } catch {
        // Silent background refresh ignores transient errors; manual actions still surface errors.
      } finally {
        inFlightRef.current = false;
      }
    }

    const timerId = window.setInterval(runRefresh, intervalMs);

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        runRefresh();
      }
    }

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    return () => {
      window.clearInterval(timerId);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
    };
  }, [intervalMs, enabled]);
}
