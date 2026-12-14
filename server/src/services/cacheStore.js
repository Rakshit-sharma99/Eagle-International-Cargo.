// Tracking cache: MongoDB when connected, in-memory otherwise.
// Each entry has freshUntil (serve without asking the carrier) and expiresAt
// (last moment it may be shown as an older copy when the carrier is down).
import { isDatabaseReady } from '../config/db.js';
import { TrackingCache } from '../models/TrackingCache.js';
import { logger } from '../utils/logger.js';

const memory = new Map();
const MAX_MEMORY_ENTRIES = 2000;

export async function getEntry(key) {
  const now = Date.now();
  if (isDatabaseReady()) {
    try {
      const doc = await TrackingCache.findOne({ key }).lean();
      if (doc && doc.expiresAt.getTime() > now) return doc;
      return null;
    } catch (err) {
      logger.warn('Cache read failed', { error: err.message });
    }
  }
  const entry = memory.get(key);
  if (entry && entry.expiresAt.getTime() > now) return entry;
  memory.delete(key);
  return null;
}

export async function setEntry(key, { carrier, found, result, freshMs, retentionMs }) {
  const now = Date.now();
  const entry = {
    key,
    carrier,
    found,
    result,
    fetchedAt: new Date(now),
    freshUntil: new Date(now + freshMs),
    expiresAt: new Date(now + Math.max(freshMs, retentionMs)),
  };
  if (isDatabaseReady()) {
    try {
      await TrackingCache.updateOne({ key }, { $set: entry }, { upsert: true });
      return entry;
    } catch (err) {
      logger.warn('Cache write failed', { error: err.message });
    }
  }
  if (memory.size >= MAX_MEMORY_ENTRIES) memory.delete(memory.keys().next().value);
  memory.set(key, entry);
  return entry;
}

export const clearMemoryCache = () => memory.clear();
