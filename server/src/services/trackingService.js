import { config } from '../config/env.js';
import { isDatabaseReady } from '../config/db.js';
import { carriers, findCarrier, detectCarrier, publicCarrierInfo } from '../integrations/carriers.js';
import { CarrierError } from '../integrations/CarrierError.js';
import { TrackingSearch } from '../models/TrackingSearch.js';
import { Errors } from '../utils/ApiError.js';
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

export async function trackShipment({ trackingNumber, carrier: requestedCarrier }) {
  if (typeof trackingNumber !== 'string' && typeof trackingNumber !== 'number') throw Errors.invalidTrackingNumber();
  if (requestedCarrier !== undefined && requestedCarrier !== '' && typeof requestedCarrier !== 'string') {
    throw Errors.unknownCarrier();
  }
  const awb = normalizeTrackingNumber(trackingNumber);
  if (!AWB_PATTERN.test(awb)) throw Errors.invalidTrackingNumber();
  const carrier = resolveCarrier(awb, requestedCarrier || undefined);

  if (carrier.mode === 'external') {
    logSearch(carrier.id, 'external');
    return {
      trackingNumber: awb,
      carrier: publicCarrierInfo(carrier),
      mode: 'external',
      externalUrl: carrier.trackingPage(awb),
    };
  }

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

export const listCarriers = () => carriers.map(publicCarrierInfo);
