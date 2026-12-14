import { logger } from '../utils/logger.js';

// Logs the route PATTERN (e.g. /api/tracking/:trackingNumber), never the real URL,
// so tracking numbers do not end up in logs.
export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const route = req.route ? `${req.baseUrl}${req.route.path}` : 'unmatched';
    logger.info('request', {
      method: req.method,
      route,
      status: res.statusCode,
      ms: Number((process.hrtime.bigint() - start) / 1_000_000n),
    });
  });
  next();
}
