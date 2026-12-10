import { useEffect, useRef, useState, useCallback } from "react";

// Polls an async fetcher every `interval` ms. Keeps previous data during refetch.
export function usePolling(fetcher, interval = 4000, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const saved = useRef(fetcher);
  saved.current = fetcher;

  const run = useCallback(async () => {
    try {
      const d = await saved.current();
      setData(d);
      setError(null);
    } catch (e) {
      setError(e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
    const id = setInterval(run, interval);
    return () => clearInterval(id);
  }, [run, interval]);

  return { data, error, refetch: run };
}
