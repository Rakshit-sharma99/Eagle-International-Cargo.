import { config } from './src/config/env.js';
import { connectDatabase, disconnectDatabase } from './src/config/db.js';
import { createApp } from './src/app.js';
import { logger } from './src/utils/logger.js';

await connectDatabase();

const server = createApp().listen(config.port, () => {
  logger.info('Server started', { port: config.port, env: config.nodeEnv });
});

async function shutdown(signal) {
  logger.info('Shutting down', { signal });
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
process.on('unhandledRejection', (err) => logger.error('Unhandled rejection', { error: err?.message }));
