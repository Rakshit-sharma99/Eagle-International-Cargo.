import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env.js';
import routes from './routes/index.js';
import { globalLimiter } from './middleware/rateLimit.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // real client IPs behind Railway / Vercel proxies

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || config.clientOrigins.includes(origin)),
      methods: ['GET', 'POST'],
      maxAge: 600,
    }),
  );
  app.use(express.json({ limit: '10kb' }));
  if (!config.isTest) app.use(requestLogger);
  app.use('/api', globalLimiter, routes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
