import { isDatabaseReady } from '../config/db.js';

export function health(req, res) {
  res.set('Cache-Control', 'no-store');
  res.json({
    success: true,
    data: { status: 'ok', uptimeSeconds: Math.round(process.uptime()), database: isDatabaseReady() ? 'connected' : 'not connected' },
  });
}
