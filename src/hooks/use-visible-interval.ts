import { useEffect, useRef } from 'react';

/**
 * Run a lightweight interval only while the document is visible.
 * Refresh immediately when the user returns so elapsed-time displays stay accurate
 * without background React updates in inactive tabs.
 */
export function useVisibleInterval(callback: () => void, delay: number | null): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null || !Number.isFinite(delay) || delay < 1) return;

    let intervalId: number | undefined;
    const stop = () => {
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
        intervalId = undefined;
      }
    };
    const start = () => {
      if (document.visibilityState === 'visible' && intervalId === undefined) {
        intervalId = window.setInterval(() => callbackRef.current(), delay);
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stop();
        return;
      }
      callbackRef.current();
      start();
    };

    start();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [delay]);
}
