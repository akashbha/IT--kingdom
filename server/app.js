import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __appFilename = fileURLToPath(import.meta.url);
const __appDirname = path.dirname(__appFilename);

dotenv.config({ path: path.resolve(__appDirname, '..', '.env') });
dotenv.config({ path: path.resolve(__appDirname, '..', 'frontend', '.env') });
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
import productsRouter, { adminProductsRouter } from './routes/products.js';
import paymentRoutes from './routes/paymentRoutes.js';
import { ensureTabs, loadAllFromSheetsToMemory } from './services/sheetService.js';
import { getEmailDebugInfo } from './services/emailService.js';
import { authenticateToken } from './middleware/auth.js';

export const apiApp = express();

// Trust reverse proxy (e.g. Render, Hostinger, Cloudflare) for accurate client IP identification
apiApp.set('trust proxy', 1);

// Security Headers
apiApp.use(
  helmet({
    contentSecurityPolicy: false, // SPA and inline styles handled by frontend Vite build
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);

// Cookie Parser for httpOnly JWT authentication
apiApp.use(cookieParser());

// Strict CORS: configured to SITE_URL with local development and cloud host allowances
const configuredSiteUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');
const renderUrl = (process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
const allowedOrigins = [
  configuredSiteUrl,
  'https://itkingdom.in',
  'https://www.itkingdom.in',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
];
if (renderUrl) allowedOrigins.push(renderUrl);

apiApp.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      try {
        const { hostname } = new URL(origin);
        if (
          hostname.endsWith('.onrender.com') ||
          hostname === 'itkingdom.in' ||
          hostname.endsWith('.itkingdom.in') ||
          hostname === 'localhost' ||
          hostname === '127.0.0.1'
        ) {
          return callback(null, true);
        }
      } catch {
        // Fall through to reject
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

const isDev = process.env.NODE_ENV !== 'production';
const isLoopbackIp = (ip) =>
  !ip ||
  ip === '127.0.0.1' ||
  ip === '::1' ||
  ip === '::ffff:127.0.0.1' ||
  ip === 'localhost';

// Global Rate Limiter for all API routes (1500 req / 15 min in prod, relaxed in dev/localhost)
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 10000 : 1500,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  skip: (req) => isDev || isLoopbackIp(req.ip),
  message: { success: false, error: 'Too many requests. Please try again later.' },
});
apiApp.use('/api', globalApiLimiter);

// Rate Limiter for Auth/Login (10 attempts per 15 minutes, relaxed on localhost in dev)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  skip: (req) => isDev && isLoopbackIp(req.ip),
  message: { success: false, error: 'Too many login attempts. Please try again after 15 minutes.' },
});

// Strict Rate Limiter for Public Customer Forms (15 submissions per 15 minutes)
const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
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

import adminCmsRoutes from './routes/adminCmsRoutes.js';
import benchJobsRoutes from './routes/benchJobsRoutes.js';
import { trackBookingByToken } from './routes/bookingRoutes.js';
import { catalogService } from './services/catalogService.js';
import { settingsService } from './services/settingsService.js';

// Mount Routes with targeted rate limiters
apiApp.use('/api/admin/auth/login', loginLimiter);
apiApp.use('/api/auth/login', loginLimiter);
apiApp.use('/api/admin/auth', authRoutes);
apiApp.use('/api/auth', authRoutes);

// Admin CMS & Operations Routes (Protected by JWT)
apiApp.use('/api/admin/products', adminProductsRouter);
apiApp.use('/api/admin', adminCmsRoutes);
apiApp.use('/api/admin/benchjobs', benchJobsRoutes);
apiApp.use('/api/admin/bench-jobs', benchJobsRoutes);
apiApp.use('/api/bench-jobs', benchJobsRoutes);
apiApp.use('/api/benchjobs', benchJobsRoutes);

// Public Routes (No Auth)
// 1. GET /api/content -> Dynamic SiteSettings & content
apiApp.get('/api/content', async (req, res) => {
  const data = await settingsService.getSettings();
  const s = data.settings || {};
  res.json({
    success: true,
    heroH1: s.hero_h1 || s.heroTitle || "Laptop Repair & Upgrades — Your Trusted Partner for Computer Services",
    subheadline: s.hero_sub || s.heroSubtitle || "Expert laptop and desktop repair, genuine hardware sales, and corporate IT procurement — all under one roof.",
    heroDescription: s.heroDescription || '',
    trustBadges: [
      s.trust_badge_1 || s.trustBadge1 || '4.9 Google Rating',
      s.trust_badge_2 || s.trustBadge2 || 'Same-Day Service',
      s.trust_badge_3 || s.trustBadge3 || '1-Year Warranty',
      s.trust_badge_4 || s.trustBadge4 || 'GST Invoicing',
    ],
    phone: s.phone || '9620969619',
    whatsapp: s.whatsapp || s.whatsappNumber || '919620969619',
    address: s.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060',
    googleMapsEmbedUrl: s.googleMapsUrl || 'https://maps.app.goo.gl/XBaCUKYwquSCyig57',
    socialLinks: {
      facebook: s.facebookUrl || '',
      instagram: s.instagramUrl || '',
      linkedin: s.linkedinUrl || '',
      youtube: s.youtubeUrl || '',
      twitter: s.twitterUrl || '',
    },
    settings: s,
    revision: data.revision,
    updatedAt: data.updatedAt,
  });
});

// 2. GET /api/services, /api/products, /api/blog -> Active catalog
apiApp.get('/api/services', (req, res) => {
  const featured = req.query.featured === 'true' || req.query.featured === '1' || req.query.home === 'true';
  const category = req.query.category || '';
  const services = catalogService.getPublicServices({ featured, category });
  res.json({ success: true, services });
});

apiApp.get('/api/services/:slugOrId', (req, res) => {
  const service = catalogService.getServiceBySlugOrId(req.params.slugOrId);
  if (!service || service.status === 'Draft' || service.status === 'Archived' || service.isPublished === false || service.active === false) {
    return res.status(404).json({ success: false, error: 'Service not found or unpublished' });
  }
  res.json({ success: true, service });
});

apiApp.use('/api/products', productsRouter);

apiApp.get('/api/blog', (req, res) => {
  let posts = catalogService.getPublicPosts();
  const limit = Number(req.query.limit);
  if (limit && limit > 0) {
    posts = posts.slice(0, limit);
  }
  res.json({ success: true, posts, blog: posts });
});

// 3. POST /api/book & /api/bookings -> Repair Bookings
apiApp.use('/api/book', publicFormLimiter, bookingRoutes);
apiApp.use('/api/bookings', publicFormLimiter, bookingRoutes);

// 4. GET /api/track/:token -> Public Timeline Tracker (Zero PII, Zero prices)
apiApp.get('/api/track/:tokenId', trackBookingByToken);
apiApp.get('/api/track', (req, res) => {
  res.status(400).json({ success: false, error: 'Token is required' });
});

// 5. POST /api/leads -> B2B & Contact leads
apiApp.use('/api/leads', publicFormLimiter, leadRoutes);
apiApp.use('/api/b2b-lead', publicFormLimiter, leadRoutes);

// 6. POST /api/quote & /api/desktop-quotes -> Custom PC build requirements
apiApp.use('/api/quote', publicFormLimiter, quoteRoutes);
apiApp.use('/api/desktop-quotes', publicFormLimiter, quoteRoutes);

apiApp.use('/api/notifications', notificationRoutes);
apiApp.use('/api/admin/metrics', metricsRoutes);
apiApp.use('/api/settings', settingsRoutes);
apiApp.use('/api/admin/sync', syncRoutes);
apiApp.use('/api/sync', syncRoutes);
apiApp.use('/api/admin/email', emailRoutes);
apiApp.use('/api/public', publicRoutes);
apiApp.get('/api/accessories', async (req, res) => {
  const { catalogService } = await import('./services/catalogService.js');
  const categoryFilter = req.query.category;
  let items = catalogService.getPublicAccessories();
  if (categoryFilter && categoryFilter.toLowerCase() !== 'all') {
    items = items.filter(
      (item) => item.category?.toLowerCase() === categoryFilter.toLowerCase()
    );
  }
  res.json({ success: true, data: items });
});
apiApp.use('/api/admin/catalog', catalogRoutes);
apiApp.use('/api/catalog', catalogRoutes);
apiApp.use('/api/payments', paymentRoutes);
apiApp.use('/api/payment', paymentRoutes);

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
