import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import bookingsRouter from './routes/bookings.js';
import productsRouter from './routes/products.js';
import blogsRouter from './routes/blogs.js';
import servicesRouter from './routes/services.js';
import coverageRouter from './routes/coverage.js';
import reviewsRouter from './routes/reviews.js';
import contactRouter from './routes/contact.js';
import ordersRouter from './routes/orders.js';
import authRouter from './routes/auth.js';
import driveRouter from './routes/drive.js';
import adminRouter from './routes/admin.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Enable CORS
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-token'],
  })
);

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Admin Privacy & Security Headers
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/admin') || req.path.startsWith('/api/admin')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }
  next();
});

// Request logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  const time = new Date().toLocaleTimeString();
  console.log(`[${time}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'IT Kingdom Bengaluru API Server',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Mount API routes
app.use('/api/bookings', bookingsRouter);
app.use('/api/products', productsRouter);
app.use('/api/blogs', blogsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/coverage', coverageRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/contact', contactRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth', authRouter);
app.use('/api/drive', driveRouter);
app.use('/api/admin', adminRouter);

// Serve static frontend build if it exists (for single-server local production deployment)
const candidateFrontendPaths = [
  path.resolve(__dirname, '../../frontend/dist'),
  path.resolve(__dirname, '../frontend/dist'),
  path.resolve(process.cwd(), 'frontend/dist'),
  path.resolve(process.cwd(), '../frontend/dist'),
];
const frontendDist = candidateFrontendPaths.find((p) => fs.existsSync(p));
if (frontendDist) {
  app.use(express.static(frontendDist));
  app.get('*', (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404 handler for API routes
app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Server Error]:', err);
  res.status(500).json({ error: 'Internal server error', details: err?.message });
});

// Start listening
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
======================================================
  IT Kingdom Express API Server is Running!
  Local Port:     ${PORT}
  Environment:    ${process.env.NODE_ENV || 'development'}
  Admin Security: Bearer Session Cryptographic Guard Active
======================================================
  `);
});

export default app;
