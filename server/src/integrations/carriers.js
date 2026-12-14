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
  },
  {
    id: 'dtdc',
    name: 'DTDC',
    website: 'https://www.dtdc.com',
    mode: 'external',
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
    trackingPage: () => 'https://www.delhivery.com/',
  },
  {
    id: 'dhl',
    name: 'DHL',
    website: 'https://www.dhl.com',
    mode: 'external',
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

export const publicCarrierInfo = ({ id, name, website, mode }) => ({ id, name, website, mode });
