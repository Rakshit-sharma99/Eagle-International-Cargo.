// Structured JSON logger. Never pass tracking numbers, names, phone numbers or
// secrets in meta; use maskAwb() when a number must appear.
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const minLevel =
  LEVELS[process.env.LOG_LEVEL] ?? (process.env.NODE_ENV === 'test' ? 50 : process.env.NODE_ENV === 'production' ? 20 : 10);

function write(level, message, meta = {}) {
  if (LEVELS[level] < minLevel) return;
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...meta });
  (level === 'error' || level === 'warn' ? console.error : console.log)(line);
}

export const logger = {
  debug: (m, meta) => write('debug', m, meta),
  info: (m, meta) => write('info', m, meta),
  warn: (m, meta) => write('warn', m, meta),
  error: (m, meta) => write('error', m, meta),
};

export const maskAwb = (awb = '') => (awb.length <= 4 ? '****' : `${'*'.repeat(awb.length - 4)}${awb.slice(-4)}`);
