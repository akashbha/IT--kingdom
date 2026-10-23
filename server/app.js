import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { connectDB, memoryStore } from './db.js';
import authRoutes, { seedInitialAdmin } from './routes/authRoutes.js';
import bookingRoutes, { seedBenchmarkToken } from './routes/bookingRoutes.js';
import quoteRoutes from './routes/quoteRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import metricsRoutes from './routes/metricsRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import syncRoutes from './routes/syncRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import catalogRoutes from './routes/catalogRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import { ensureTabs, loadAllFromSheetsToMemory } from './services/sheetService.js';
import { getEmailDebugInfo } from './services/emailService.js';
import { authenticateToken } from './middleware/auth.js';

export const apiApp = express();

// Security Headers
apiApp.use(
  helmet({
    contentSecurityPolicy: false, // SPA and inline styles handled by frontend Vite build
    crossOriginEmbedderPolicy: false,
  })
);

// Cookie Parser for httpOnly JWT authentication
apiApp.use(cookieParser());

// Strict CORS: configured to SITE_URL with local development allowances
const configuredSiteUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');
const allowedOrigins = [
  configuredSiteUrl,
  'https://itkingdom.in',
  'https://www.itkingdom.in',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
];

apiApp.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(new Error('CORS not allowed for this origin'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Strict JSON body size limit (prevent denial of service)
apiApp.use(express.json({ limit: '500kb' }));
apiApp.use(express.urlencoded({ extended: true, limit: '500kb' }));

// Global Rate Limiter for all API routes (150 requests per 15 minutes)
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Please try again later.' },
});
apiApp.use('/api', globalApiLimiter);

// Strict Rate Limiter for Auth/Login (5 attempts per 15 minutes)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts. Please try again after 15 minutes.' },
});

// Strict Rate Limiter for Public Customer Forms (15 submissions per 15 minutes)
const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Submission limit reached. Please wait or contact our shop on WhatsApp.' },
});

// Initialize Google Sheets Database on boot
connectDB().then(async () => {
  await ensureTabs();
  await loadAllFromSheetsToMemory();
  await seedInitialAdmin();
  await seedBenchmarkToken();
});

// Public Health Check Endpoint (Never exposes sheet ID or sensitive credentials)
apiApp.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    db: 'Google Sheets API v4',
    database: 'Google Sheets API v4 (Single Source of Truth)',
    sheetConfigured: Boolean(process.env.GOOGLE_SHEET_ID && (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || process.env.GOOGLE_APPLICATION_CREDENTIALS)),
    memoryCache: {
      bookings: memoryStore.bookings.size,
      quotes: memoryStore.quotes.size,
      leads: memoryStore.leads.size,
      notifications: memoryStore.notifications.size,
    },
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Admin-JWT Protected Debug Truth Endpoint (Zero secret exposure)
apiApp.get('/api/health/debug', authenticateToken, async (req, res) => {
  const { settingsService } = await import('./services/settingsService.js');
  const { catalogService } = await import('./services/catalogService.js');
  const { getSyncStatus } = await import('./services/sheetService.js');
  const { memoryStore } = await import('./db.js');

  res.json({
    success: true,
    database: 'Google Sheets API v4',
    sheetSync: getSyncStatus(),
    ...getEmailDebugInfo(),
    settingsRevision: settingsService.revision,
    settingsUpdatedAt: settingsService.updatedAt,
    counts: {
      bookings: memoryStore.bookings.size,
      quotes: memoryStore.quotes.size,
      leads: memoryStore.leads.size,
      notifications: memoryStore.notifications.size,
      products: catalogService.products.length,
      services: catalogService.services.length,
      posts: catalogService.posts.length,
    },
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes with targeted rate limiters
apiApp.use('/api/admin/auth/login', loginLimiter);
apiApp.use('/api/auth/login', loginLimiter);
apiApp.use('/api/admin/auth', authRoutes);
apiApp.use('/api/auth', authRoutes);

apiApp.use('/api/bookings', publicFormLimiter, bookingRoutes);
apiApp.use('/api/admin', bookingRoutes);
apiApp.use('/api/desktop-quotes', publicFormLimiter, quoteRoutes);
apiApp.use('/api/leads', publicFormLimiter, leadRoutes);
apiApp.use('/api/notifications', notificationRoutes);
apiApp.use('/api/admin/metrics', metricsRoutes);
apiApp.use('/api/settings', settingsRoutes);
apiApp.use('/api/admin/sync', syncRoutes);
apiApp.use('/api/sync', syncRoutes);
apiApp.use('/api/admin/email', emailRoutes);
apiApp.use('/api/public', publicRoutes);
apiApp.use('/api/admin/catalog', catalogRoutes);
apiApp.use('/api/catalog', catalogRoutes);

// 404 Handler for API routes
apiApp.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: `API endpoint ${req.method} ${req.originalUrl || req.path} not found` });
});

// Global Error Handler (No stack traces in production)
apiApp.use((err, req, res, next) => {
  console.error('[API Error]', err);
  const isDev = process.env.NODE_ENV === 'development';
  res.status(err.status || 500).json({
    success: false,
    error: 'Internal server error',
    message: isDev ? err.message : undefined,
  });
});

export default apiApp;
