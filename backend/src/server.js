import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedDatabase } from './seed/seedRunner.js';

async function startServer() {
  const dbConnected = await connectDatabase();

  if (dbConnected && env.autoSeed) {
    try {
      await seedDatabase();
    } catch (error) {
      console.error('[seed] Auto-seed skipped due to error:', error.message);
    }
  } else if (!dbConnected) {
    console.warn(
      '[server] Starting API server without an active MongoDB connection. Check MONGODB_URI or start mongod.'
    );
  }

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`[server] Explore Pakistan API listening on http://localhost:${env.port}`);
  });

  const shutdown = (signal) => {
    console.log(`[server] Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
