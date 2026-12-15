const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class ApiRequestError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, options);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiRequestError('Could not connect. Check your internet connection and try again.', 'NETWORK', 0);
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new ApiRequestError(
      body?.error?.message || 'Our tracking service is busy for a moment. Please try again.',
      body?.error?.code || 'UNKNOWN',
      res.status,
    );
  }
  return body.data;
}

// No carrier is sent: the server detects it from the number.
export const trackShipment = (trackingNumber, signal) =>
  request('/api/tracking/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackingNumber }),
    signal,
  });

export const getCarriers = (signal) => request('/api/carriers', { signal });
