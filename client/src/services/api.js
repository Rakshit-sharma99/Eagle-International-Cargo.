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
      body?.error?.message || 'Something went wrong on our side. Try again shortly.',
      body?.error?.code || 'UNKNOWN',
      res.status,
    );
  }
  return body.data;
}

export const trackShipment = (trackingNumber, carrier, signal) =>
  request('/api/tracking/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackingNumber, ...(carrier && { carrier }) }),
    signal,
  });

export const getCarriers = (signal) => request('/api/carriers', { signal });
