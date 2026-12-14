import mongoose from 'mongoose';

// Short-lived copy of a carrier response. Documents delete themselves at expiresAt
// (CACHE_RETENTION_HOURS), so shipment data is never kept long term.
const trackingCacheSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // "<carrier>:<awb>"
    carrier: { type: String, required: true },
    found: { type: Boolean, required: true },
    result: { type: mongoose.Schema.Types.Mixed },
    fetchedAt: { type: Date, required: true },
    freshUntil: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

trackingCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const TrackingCache = mongoose.model('TrackingCache', trackingCacheSchema);
