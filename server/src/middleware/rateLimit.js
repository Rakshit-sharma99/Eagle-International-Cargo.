import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

const limited = (message) => ({ success: false, error: { code: 'RATE_LIMITED', message } });

export const trackingLimiter = rateLimit({
  windowMs: 60_000,
  limit: config.rateLimitPerMinute,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: limited('Too many tracking requests. Wait a minute and try again.'),
});

export const globalLimiter = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: limited('Too many requests. Wait a minute and try again.'),
});
