import express from 'express';
import { Booking } from '../models/Booking.js';
import { DesktopQuote } from '../models/DesktopQuote.js';
import { Lead } from '../models/Lead.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { noCacheAdmin } from '../middleware/noCacheAdmin.js';
import { settingsService } from '../services/settingsService.js';
import { catalogService } from '../services/catalogService.js';

const router = express.Router();

router.use(noCacheAdmin);

async function aggregateMetrics() {
  const isLiveDb = isDbConnected();

  if (isLiveDb) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      activeBookings,
      todayBookings,
      totalQuotes,
      pendingQuotes,
      totalLeads,
      newLeads,
      unreadNotifs,
      recentLogs,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ['New', 'Under Inspection', 'Estimate Ready', 'In Progress'] } }),
      Booking.countDocuments({ createdAt: { $gte: today } }),
      DesktopQuote.countDocuments(),
      DesktopQuote.countDocuments({ status: { $in: ['New', 'Under Review'] } }),
      Lead.countDocuments(),
      Lead.countDocuments({ status: 'New' }),
      Notification.countDocuments({ recipientRole: { $in: ['admin', 'all'] }, isRead: false }),
      AuditLog.find().sort({ createdAt: -1 }).limit(10),
    ]);

    return {
      isDbConnected: true,
      totalBookings,
      activeBookings,
      todayBookings,
      totalQuotes,
      pendingQuotes,
      totalLeads,
      newLeads,
      unreadNotifs,
      recentLogs,
      settingsRevision: settingsService.revision,
      settingsUpdatedAt: settingsService.updatedAt,
      productsCount: catalogService.products.length,
      servicesCount: catalogService.services.length,
      postsCount: catalogService.posts.length,
    };
  } else {
    const bookings = Array.from(memoryStore.bookings.values());
    const quotes = Array.from(memoryStore.quotes.values());
    const leads = Array.from(memoryStore.leads.values());
    const notifs = Array.from(memoryStore.notifications.values());

    return {
      isDbConnected: false,
      totalBookings: bookings.length,
      activeBookings: bookings.filter((b) => !['Delivered', 'Cancelled'].includes(b.status)).length,
      todayBookings: bookings.length,
      totalQuotes: quotes.length,
      pendingQuotes: quotes.filter((q) => ['New', 'Under Review'].includes(q.status)).length,
      totalLeads: leads.length,
      newLeads: leads.filter((l) => l.status === 'New').length,
      unreadNotifs: notifs.filter((n) => !n.isRead).length,
      recentLogs: memoryStore.auditLogs.slice(-10),
      settingsRevision: settingsService.revision,
      settingsUpdatedAt: settingsService.updatedAt,
      productsCount: catalogService.products.length,
      servicesCount: catalogService.services.length,
      postsCount: catalogService.posts.length,
    };
  }
}

/**
 * GET /api/admin/metrics & POST /api/admin/metrics
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const metrics = await aggregateMetrics();
    res.json({ success: true, metrics });
  } catch (err) {
    console.error('Metrics aggregation error:', err);
    res.status(500).json({ success: false, error: 'Failed to aggregate admin metrics' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const metrics = await aggregateMetrics();
    res.json({ success: true, metrics });
  } catch (err) {
    console.error('Metrics aggregation error:', err);
    res.status(500).json({ success: false, error: 'Failed to aggregate admin metrics' });
  }
});

/**
 * GET /api/admin/metrics/debug or /api/health/debug
 * Admin-JWT protected debug ground truth endpoint
 */
router.get('/debug', authenticateToken, async (req, res) => {
  try {
    const metrics = await aggregateMetrics();
    res.json({
      success: true,
      mongoConnected: isDbConnected(),
      settingsRevision: settingsService.revision,
      settingsUpdatedAt: settingsService.updatedAt,
      counts: {
        bookings: metrics.totalBookings,
        quotes: metrics.totalQuotes,
        leads: metrics.totalLeads,
        unreadNotifications: metrics.unreadNotifs,
        products: metrics.productsCount,
        services: metrics.servicesCount,
        posts: metrics.postsCount,
      },
      lastSync: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
