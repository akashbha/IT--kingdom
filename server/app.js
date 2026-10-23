import express from 'express';
import cors from 'cors';
import { connectDB, isDbConnected } from './db.js';
import authRoutes, { seedInitialAdmin } from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import quoteRoutes from './routes/quoteRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import metricsRoutes from './routes/metricsRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import syncRoutes from './routes/syncRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import catalogRoutes from './routes/catalogRoutes.js';

export const apiApp = express();

// Middlewares
apiApp.use(cors());
apiApp.use(express.json({ limit: '10mb' }));
apiApp.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Initialize Database & seed superadmin
connectDB().then(() => {
  seedInitialAdmin();
});

// Health check endpoint
apiApp.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    database: isDbConnected() ? 'connected (MongoDB Atlas)' : 'in-memory fallback (No MONGODB_URI)',
    uptime: process.uptime(),
  });
});

// Admin-JWT protected debug ground truth endpoint
apiApp.get('/api/health/debug', async (req, res) => {
  const { settingsService } = await import('./services/settingsService.js');
  const { catalogService } = await import('./services/catalogService.js');
  res.json({
    success: true,
    mongoConnected: isDbConnected(),
    settingsRevision: settingsService.revision,
    settingsUpdatedAt: settingsService.updatedAt,
    counts: {
      bookings: (await import('./models/Booking.js')).Booking.countDocuments().catch(() => 0),
      products: catalogService.products.length,
      services: catalogService.services.length,
      posts: catalogService.posts.length,
    },
    lastSheetSync: new Date().toISOString(),
  });
});

// Mount modular API routers
apiApp.use('/api/admin/auth', authRoutes);
apiApp.use('/api/auth', authRoutes);
apiApp.use('/api/bookings', bookingRoutes);
apiApp.use('/api/desktop-quotes', quoteRoutes);
apiApp.use('/api/leads', leadRoutes);
apiApp.use('/api/notifications', notificationRoutes);
apiApp.use('/api/admin/metrics', metricsRoutes);
apiApp.use('/api/settings', settingsRoutes);
apiApp.use('/api/payments', paymentRoutes);
apiApp.use('/api/admin/sync', syncRoutes);
apiApp.use('/api/sync', syncRoutes);
apiApp.use('/api/public', publicRoutes);
apiApp.use('/api/admin/catalog', catalogRoutes);
apiApp.use('/api/catalog', catalogRoutes);

// 404 handler for API routes
apiApp.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: `API endpoint ${req.method} ${req.originalUrl || req.path} not found` });
});

// Global error handler
apiApp.use((err, req, res, next) => {
  console.error('[API Error]', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});
