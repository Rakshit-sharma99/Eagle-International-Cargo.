import { config } from '../config/env.js';
import { isDatabaseReady } from '../config/db.js';
import { carriers, findCarrier, detectCarrier, publicCarrierInfo, rankByHint } from '../integrations/carriers.js';
import { CarrierError } from '../integrations/CarrierError.js';
import { TrackingSearch } from '../models/TrackingSearch.js';
import { ApiError, Errors } from '../utils/ApiError.js';
import { logger, maskAwb } from '../utils/logger.js';
import { toTrackingResult } from '../utils/normalize.js';
import { getEntry, setEntry } from './cacheStore.js';

const AWB_PATTERN = /^[A-Z0-9-]{4,30}$/;
const inFlight = new Map(); // one carrier request per AWB at a time

export const normalizeTrackingNumber = (value) => String(value).replace(/\s+/g, '').toUpperCase();

export function resolveCarrier(awb, requestedId) {
  if (requestedId) {
    const carrier = findCarrier(requestedId);
    if (!carrier) throw Errors.unknownCarrier();
    return carrier;
  }
  return detectCarrier(awb) ?? findCarrier(config.defaultCarrier) ?? carriers[0];
}

function logSearch(carrier, outcome, cached = false) {
  if (!isDatabaseReady()) return;
  TrackingSearch.create({ carrier, outcome, cached }).catch((err) =>
    logger.warn('Search log write failed', { error: err.message }),
  );
}

async function callCarrier(carrier, awb) {
  try {
    return await carrier.track(awb);
  } catch (err) {
    // A network blip is worth one retry; tracking lookups are read-only so this is safe.
    if (err instanceof CarrierError && err.code === 'UNREACHABLE') {
      await new Promise((r) => setTimeout(r, 600));
      return carrier.track(awb);
    }
    throw err;
  }
}

function present(entry, { cached, stale = false }) {
  return { ...entry.result, fetchedAt: entry.fetchedAt.toISOString(), cached, stale };
}

function externalResult(carrier, awb) {
  logSearch(carrier.id, 'external');
  return {
    trackingNumber: awb,
    carrier: publicCarrierInfo(carrier),
    mode: 'external',
    externalUrl: carrier.trackingPage(awb),
  };
}

// Live lookup with one carrier. Throws SHIPMENT_NOT_FOUND / CARRIER_UNAVAILABLE.
async function trackLive(carrier, awb) {
  const key = `${carrier.id}:${awb}`;
  const existing = await getEntry(key);
  if (existing && existing.freshUntil.getTime() > Date.now()) {
    logSearch(carrier.id, existing.found ? 'found' : 'not_found', true);
    if (!existing.found) throw Errors.notFound(awb);
    return present(existing, { cached: true });
  }

  if (!inFlight.has(key)) {
    inFlight.set(
      key,
      callCarrier(carrier, awb).finally(() => inFlight.delete(key)),
    );
  }

  let raw;
  try {
    raw = await inFlight.get(key);
  } catch (err) {
    if (!(err instanceof CarrierError)) throw err;
    logger.warn('Carrier request failed', { carrier: carrier.id, code: err.code, detail: err.message, awb: maskAwb(awb) });
    if (existing?.found) {
      // Carrier is down but we have a recent copy: show it, clearly marked with its time.
      logSearch(carrier.id, 'stale', true);
      return present(existing, { cached: true, stale: true });
    }
    logSearch(carrier.id, 'carrier_error');
    throw Errors.carrierUnavailable(carrier.name, err.code === 'TIMEOUT');
  }

  if (!raw.found) {
    await setEntry(key, { carrier: carrier.id, found: false, result: null, freshMs: config.cache.notFoundMs, retentionMs: 0 });
    logSearch(carrier.id, 'not_found');
    throw Errors.notFound(awb);
  }

  const result = toTrackingResult(raw, carrier, awb);
  const entry = await setEntry(key, {
    carrier: carrier.id,
    found: true,
    result,
    freshMs: config.cache.freshMs,
    retentionMs: config.cache.retentionMs,
  });
  logSearch(carrier.id, 'found');
  return present(entry, { cached: false });
}

// Live carriers to ask when the customer doesn't say who shipped it: the
// default carrier first, then any other live integration.
const autoCarriers = () =>
  carriers
    .filter((c) => c.mode === 'live')
    .sort((a, b) => Number(b.id === config.defaultCarrier) - Number(a.id === config.defaultCarrier));

// No live carrier knows the number (or none answered): instead of an error,
// hand back the couriers it could belong to, most likely first.
function lookupResult(awb, checked, unavailable) {
  const offline = checked.filter((c) => unavailable.includes(c.id) && c.trackingPage);
  const others = carriers.filter((c) => c.mode !== 'live' && c.trackingPage);
  const ranked = [...offline.map((c) => ({ c, likely: true })), ...rankByHint(awb, others)];
  return {
    trackingNumber: awb,
    mode: 'lookup',
    reason: unavailable.length ? 'unavailable' : 'not_found',
    checked: checked.map(publicCarrierInfo),
    candidates: ranked.map(({ c, likely }) => ({ ...publicCarrierInfo(c), url: c.trackingPage(awb), likely })),
  };
}

export async function trackShipment({ trackingNumber, carrier: requestedCarrier }) {
  if (typeof trackingNumber !== 'string' && typeof trackingNumber !== 'number') throw Errors.invalidTrackingNumber();
  if (requestedCarrier !== undefined && requestedCarrier !== '' && typeof requestedCarrier !== 'string') {
    throw Errors.unknownCarrier();
  }
  const awb = normalizeTrackingNumber(trackingNumber);
  if (!AWB_PATTERN.test(awb)) throw Errors.invalidTrackingNumber();

  // Explicit carrier (API callers): behave strictly, errors included.
  if (requestedCarrier) {
    const carrier = resolveCarrier(awb, requestedCarrier);
    return carrier.mode === 'external' ? externalResult(carrier, awb) : trackLive(carrier, awb);
  }

  // Automatic: a format unique to one carrier wins outright…
  const detected = detectCarrier(awb);
  if (detected) return detected.mode === 'external' ? externalResult(detected, awb) : trackLive(detected, awb);

  // …otherwise ask every live carrier, then fall back to likely couriers.
  const checked = autoCarriers();
  const unavailable = [];
  for (const carrier of checked) {
    try {
      return await trackLive(carrier, awb);
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      if (err.code === 'CARRIER_UNAVAILABLE') unavailable.push(carrier.id);
      else if (err.code !== 'SHIPMENT_NOT_FOUND') throw err;
    }
  }
  return lookupResult(awb, checked, unavailable);
}

export const listCarriers = () => carriers.map(publicCarrierInfo);
