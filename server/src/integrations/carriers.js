// Carrier registry. Every carrier has the same shape:
//   mode 'live'     -> track(awb) returns raw tracking data { found, fields, events, details }
//   mode 'external' -> no authorised integration yet; customers are sent to the
//                      carrier's official tracking page via trackingPage(awb)
// To add a live integration later: create integrations/<carrier>/index.js exporting
// trackShipment(awb), then switch that carrier's entry to mode 'live'.
// External URLs must be re-checked before launch (see docs/CARRIERS.md).
import { trackShipment as trackM5c } from './m5c/index.js';

export const carriers = [
  {
    id: 'm5c',
    name: 'M5C Logistics',
    website: 'https://m5clogs.com',
    mode: 'live',
    track: trackM5c,
    trackingPage: () => 'https://m5clogs.com/track.aspx',
  },
  {
    id: 'dtdc',
    name: 'DTDC',
    website: 'https://www.dtdc.com',
    mode: 'external',
    hint: /^[A-Z][0-9]{8}$/, // commonly one letter + 8 digits
    trackingPage: () => 'https://www.dtdc.com/track-your-shipment/',
  },
  {
    id: 'shree-maruti',
    name: 'Shree Maruti Courier',
    website: 'https://www.shreemaruti.com',
    mode: 'external',
    trackingPage: () => 'https://www.shreemaruti.com/',
  },
  {
    id: 'delhivery',
    name: 'Delhivery',
    website: 'https://www.delhivery.com',
    mode: 'external',
    hint: /^[0-9]{13,14}$/, // waybills are usually 13-14 digits
    trackingPage: () => 'https://www.delhivery.com/',
  },
  {
    id: 'dhl',
    name: 'DHL',
    website: 'https://www.dhl.com',
    mode: 'external',
    hint: /^[0-9]{10}$/, // DHL Express waybills are 10 digits
    trackingPage: (awb) => `https://www.dhl.com/in-en/home/tracking.html?tracking-id=${encodeURIComponent(awb)}`,
  },
  {
    id: 'ups',
    name: 'UPS',
    website: 'https://www.ups.com',
    mode: 'external',
    // UPS numbers have a reliable, documented format: "1Z" + 16 characters.
    pattern: /^1Z[0-9A-Z]{16}$/,
    trackingPage: (awb) => `https://www.ups.com/track?tracknum=${encodeURIComponent(awb)}`,
  },
];

export const findCarrier = (id) => carriers.find((c) => c.id === id);

// Only formats that are unique to one carrier are used for detection. Numeric
// AWBs overlap between Indian couriers, so those fall back to DEFAULT_CARRIER
// (or the carrier the customer picked).
export function detectCarrier(awb) {
  return carriers.find((c) => c.pattern?.test(awb)) ?? null;
}

// Hints only rank the likely couriers when no live carrier knows the number;
// they are never treated as proof (formats overlap between couriers).
export const rankByHint = (awb, list) =>
  list
    .map((c, i) => ({ c, i, likely: Boolean(c.hint?.test(awb)) }))
    .sort((a, b) => Number(b.likely) - Number(a.likely) || a.i - b.i);

export const publicCarrierInfo = ({ id, name, website, mode }) => ({ id, name, website, mode });
