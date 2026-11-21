import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { config } from './config/env.js';

async function bootstrap() {
  console.log('[PaperMind AI] Starting server...');
  
  // Connect to database
  await connectDB();

  const app = createApp();

  const server = app.listen(config.port, () => {
    console.log(`[PaperMind AI] Server running in ${config.env} mode on port ${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[PaperMind AI] Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      console.log('[PaperMind AI] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('[PaperMind AI] Bootstrap error:', err);
  process.exit(1);
});
