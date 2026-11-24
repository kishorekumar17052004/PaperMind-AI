import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { successResponse } from './utils/response.js';

// Route imports
import authRoutes from './routes/auth.routes.js';
import documentRoutes from './routes/document.routes.js';
import chatRoutes from './routes/chat.routes.js';

export function createApp() {
  const app = express();

  // Basic security and request processing
  app.use(helmet());

  const corsOptions = {
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);

      const normalizedClient = (config.clientUrl || '').replace(/\/+$/, '');
      if (
        origin === normalizedClient ||
        origin === 'http://localhost:5173' ||
        origin === 'http://127.0.0.1:5173' ||
        origin === 'http://localhost:3000' ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.onrender.com') ||
        !config.isProd
      ) {
        return callback(null, true);
      }

      // Permissive fallback so production Vercel previews and custom domains connect reliably
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  };

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));

  // Request ID middleware
  app.use(requestIdMiddleware);

  // Parsers with size bounds
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Global rate limiter
  const globalLimiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      data: null,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
      },
    },
  });
  app.use('/api/', globalLimiter);

  // Root index and health endpoints
  app.get(['/', '/api'], (req, res) => {
    return successResponse(res, {
      name: 'PaperMind AI API',
      status: 'operational',
      health: '/api/health',
      version: '1.0.0',
    });
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    return successResponse(res, {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      environment: config.env,
    });
  });

  // Mount API modules
  app.use('/api/auth', authRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/chats', chatRoutes);

  // 404 and global error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
