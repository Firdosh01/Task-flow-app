import { useEffect, useRef, useState } from 'react';

/** Waits for typing to pause before a value is sent to the server. */
export function useDebounced<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/** State for a pull-to-refresh control; background refetches do not show the spinner. */
export function useRefresh(...refetch: (() => Promise<unknown>)[]) {
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = () => {
    setRefreshing(true);
    Promise.all(refetch.map((run) => run())).finally(() => setRefreshing(false));
  };
  return { refreshing, onRefresh };
}

/** Ignores taps while the previous submission is still running (faster than a state update). */
export function useSubmitLock() {
  const busy = useRef(false);
  return async (work: () => Promise<unknown>) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await work();
    } finally {
      busy.current = false;
    }
  };
}
