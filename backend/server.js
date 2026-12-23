import 'dotenv/config';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';

import { connectDB } from './src/config/db.js';
import { initSocketServer } from './src/config/socket.js';
import sessionRoutes from './src/routes/sessionRoutes.js';
import photoRoutes from './src/routes/photoRoutes.js';
import authRoutes from './src/routes/auth.route.js';
import feedbackRoutes from './src/routes/feedback.route.js';
import announcementRoutes from './src/routes/announcement.route.js';
import analyticsRoutes from './src/routes/analytics.route.js';
import heroSlideRoutes from './src/routes/heroSlide.route.js';
import aiRoutes from './src/routes/ai.route.js';

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Socket.io
initSocketServer(server);

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// Cross-Origin Resource Sharing
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use((req, res, next) => {
  const requestOrigin = `${req.protocol}://${req.get('host')}`;
  return cors({
    origin: (origin, callback) => {
      // Allow requests with no origin, same-origin requests, or configured CLIENT_URL origins
      if (
        !origin ||
        origin === requestOrigin ||
        allowedOrigins.includes(origin) ||
        allowedOrigins.includes('*')
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
  })(req, res, next);
});

// Rate Limiting (10,000 requests per 15 minutes per IP in production; skipped in development)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    process.env.NODE_ENV !== 'production' ||
    req.path === '/analytics/track' ||
    req.path === '/health',
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// Request parsing & cookies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Health Check Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'fotobooth-backend',
    timestamp: new Date().toISOString()
  });
});

// Feature API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/hero-slides', heroSlideRoutes);
app.use('/api/ai', aiRoutes);

// Serve built frontend (single-service fullstack deployment on Render)
const frontendDistPath = path.resolve(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    return res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message || err);
  const status = err.status || (err.name === 'ZodError' ? 400 : 500);
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    errors: err.errors || undefined
  });
});

const PORT = process.env.PORT || 5000;

// Connect Database and Start Server
async function startServer() {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`🚀 Fotobooth backend running on http://localhost:${PORT}`);
    console.log(`📡 Healthcheck available at http://localhost:${PORT}/api/health`);
  });
}

// Only start when executed directly
if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer();
}

export { app, server };
