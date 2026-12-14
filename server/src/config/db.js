import mongoose from 'mongoose';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

mongoose.set('strictQuery', true);
mongoose.set('sanitizeFilter', true); // blocks {$gt: ...} style operators in query filters

export async function connectDatabase() {
  if (!config.mongoUri) {
    const level = config.isProduction ? 'warn' : 'info';
    logger[level]('MONGODB_URI not set: using in-memory cache, search logging disabled');
    return;
  }
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
    logger.info('MongoDB connected');
  } catch (err) {
    // Tracking keeps working with the in-memory cache if the database is down.
    logger.error('MongoDB connection failed: falling back to in-memory cache', { error: err.message });
  }
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
}

export const isDatabaseReady = () => mongoose.connection.readyState === 1;

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
