import { trackShipment, listCarriers } from '../services/trackingService.js';

export async function trackFromBody(req, res) {
  const { trackingNumber, carrier } = req.body ?? {};
  res.json({ success: true, data: await trackShipment({ trackingNumber, carrier }) });
}

export async function trackFromParams(req, res) {
  const carrier = typeof req.query.carrier === 'string' ? req.query.carrier : undefined;
  res.json({ success: true, data: await trackShipment({ trackingNumber: req.params.trackingNumber, carrier }) });
}

export function getCarriers(req, res) {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ success: true, data: listCarriers() });
}
