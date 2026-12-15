import { useCallback, useEffect, useState } from 'react';
import { trackShipment } from '../services/api.js';

// Hiccups worth retrying quietly (API restarting, network blip, 5xx):
// the customer keeps seeing "searching" instead of an error.
const TRANSIENT = new Set(['NETWORK', 'UNKNOWN', 'INTERNAL_ERROR', 'CARRIER_UNAVAILABLE']);
const DELAYS = [600, 1200, 2000, 3000, 4000]; // ~11s: covers an API restart

const wait = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    }, { once: true });
  });

async function trackWithRetry(awb, signal) {
  for (let i = 0; ; i += 1) {
    try {
      return await trackShipment(awb, signal);
    } catch (error) {
      const transient = TRANSIENT.has(error.code) || error.status >= 500;
      if (error.name === 'AbortError' || !transient || i >= DELAYS.length) throw error;
      await wait(DELAYS[i], signal);
    }
  }
}

export function useTracking(awb) {
  const [state, setState] = useState({ status: 'idle', data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!awb) {
      setState({ status: 'idle', data: null, error: null });
      return undefined;
    }
    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: null });
    trackWithRetry(awb, controller.signal)
      .then((data) => setState({ status: 'success', data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', data: null, error });
      });
    return () => controller.abort();
  }, [awb, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
