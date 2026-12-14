import 'dotenv/config';

const env = process.env;
const num = (value, fallback) => (Number.isFinite(Number(value)) && value !== '' ? Number(value) : fallback);
const list = (value, fallback) =>
  (value || fallback)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const config = Object.freeze({
  nodeEnv: env.NODE_ENV || 'development',
  isProduction: env.NODE_ENV === 'production',
  isTest: env.NODE_ENV === 'test',
  port: num(env.PORT, 5000),
  clientOrigins: list(env.CLIENT_ORIGIN, 'http://localhost:5173'),
  mongoUri: env.MONGODB_URI || '',
  defaultCarrier: env.DEFAULT_CARRIER || 'm5c',
  cache: {
    freshMs: num(env.CACHE_FRESH_MINUTES, 10) * 60_000,
    notFoundMs: 2 * 60_000,
    retentionMs: num(env.CACHE_RETENTION_HOURS, 24) * 3_600_000,
  },
  searchLogRetentionDays: num(env.SEARCH_LOG_RETENTION_DAYS, 90),
  rateLimitPerMinute: num(env.RATE_LIMIT_PER_MINUTE, 20),
  m5c: {
    trackUrl: env.M5C_TRACK_URL || 'https://m5clogs.com/track.aspx',
    timeoutMs: num(env.M5C_TIMEOUT_MS, 15_000),
    saveResponses: env.M5C_SAVE_RESPONSES === 'true',
  },
});
