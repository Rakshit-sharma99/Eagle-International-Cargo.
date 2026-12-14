import mongoose from 'mongoose';
import { config } from '../config/env.js';

// Anonymous usage log: which carrier, what happened, when. No tracking numbers,
// IP addresses or personal data are stored. Expires after SEARCH_LOG_RETENTION_DAYS.
const trackingSearchSchema = new mongoose.Schema(
  {
    carrier: { type: String, required: true },
    outcome: {
      type: String,
      enum: ['found', 'not_found', 'external', 'carrier_error', 'stale'],
      required: true,
    },
    cached: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

trackingSearchSchema.index({ createdAt: 1 }, { expireAfterSeconds: config.searchLogRetentionDays * 86_400 });
trackingSearchSchema.index({ carrier: 1, outcome: 1, createdAt: -1 });

export const TrackingSearch = mongoose.model('TrackingSearch', trackingSearchSchema);
