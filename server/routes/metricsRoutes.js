import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { noCacheAdmin } from '../middleware/noCacheAdmin.js';
import { settingsService } from '../services/settingsService.js';
import { catalogService } from '../services/catalogService.js';

const router = express.Router();
router.use(noCacheAdmin);

function aggregateMetrics() {
  const bookings = Array.from(memoryStore.bookings.values());
  const quotes = Array.from(memoryStore.quotes.values());
  const leads = Array.from(memoryStore.leads.values());
  const notifs = Array.from(memoryStore.notifications.values());

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const oneWeekAgo = new Date(now.getTime() - 7 * 86400000);

  // Requirement 6 Overview KPIs:
  // new today, open, awaiting customer, completed this week
  const allRequests = [
    ...bookings.map((b) => ({ ...b, itemType: 'repair' })),
    ...quotes.map((q) => ({ ...q, itemType: 'quote' })),
    ...leads.map((l) => ({ ...l, itemType: 'lead' })),
  ];

  const newToday = allRequests.filter((r) => {
    const d = new Date(r.createdAt || 0);
    return d >= startOfToday;
  }).length;

  const openRequests = allRequests.filter((r) => {
    const s = String(r.status || '').toLowerCase();
    return !['completed', 'delivered', 'closed', 'cancelled'].includes(s);
  }).length;

  const awaitingCustomer = allRequests.filter((r) => {
    const s = String(r.status || '').toLowerCase();
    return s.includes('estimate') || s.includes('quotation sent') || s.includes('awaiting');
  }).length;

  const completedThisWeek = allRequests.filter((r) => {
    const s = String(r.status || '').toLowerCase();
    const d = new Date(r.updatedAt || r.createdAt || 0);
    return ['completed', 'delivered', 'closed'].includes(s) && d >= oneWeekAgo;
  }).length;

  // Breakdown by request type
  const breakdownByType = {
    repairs: bookings.length,
    desktopQuotes: quotes.length,
    generalLeads: leads.length,
  };

  // Breakdown by locality
  const localityMap = {};
  for (const b of bookings) {
    const addr = (b.address || 'Kengeri').toLowerCase();
    let loc = 'Other';
    if (addr.includes('kengeri')) loc = 'Kengeri';
    else if (addr.includes('rr nagar') || addr.includes('rajarajeshwari')) loc = 'RR Nagar';
    else if (addr.includes('ullal')) loc = 'Ullal';
    else if (addr.includes('nagarbhavi') || addr.includes('nagarabhavi')) loc = 'Nagarabhavi';
    else if (addr.includes('vijayanagar')) loc = 'Vijayanagar';
    localityMap[loc] = (localityMap[loc] || 0) + 1;
  }

  // Requests over time (last 7 days)
  const timeline = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now.getTime() - i * 86400000);
    const dayStr = day.toISOString().split('T')[0];
    const count = allRequests.filter((r) => (r.createdAt || '').startsWith(dayStr)).length;
    timeline.push({ date: dayStr, count });
  }

  // Recent activity table (combined sorted list)
  const recentTable = allRequests
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 15)
    .map((r) => ({
      id: r.tokenId || r.quoteId || r._id,
      name: r.customerName || r.name || 'Customer',
      phone: r.phone,
      type: r.itemType,
      status: r.status,
      date: r.createdAt,
    }));

  return {
    kpis: {
      newToday,
      open: openRequests,
      awaitingCustomer,
      completedThisWeek,
    },
    // Backwards-compatible fields for existing dashboard cards
    totalBookings: bookings.length,
    activeBookings: bookings.filter((b) => !['Delivered', 'Cancelled', 'Completed'].includes(b.status)).length,
    todayBookings: bookings.filter((b) => new Date(b.createdAt || 0) >= startOfToday).length,
    totalQuotes: quotes.length,
    pendingQuotes: quotes.filter((q) => ['New', 'Under Review'].includes(q.status)).length,
    totalLeads: leads.length,
    newLeads: leads.filter((l) => l.status === 'New').length,
    unreadNotifs: notifs.filter((n) => !n.isRead).length,
    breakdownByType,
    breakdownByLocality: localityMap,
    requestsOverTime: timeline,
    recentTable,
    recentLogs: memoryStore.auditLogs.slice(-10),
    settingsRevision: settingsService.revision,
    settingsUpdatedAt: settingsService.updatedAt,
    productsCount: catalogService.products.length,
    servicesCount: catalogService.services.length,
    postsCount: catalogService.posts.length,
  };
}

router.get('/', authenticateToken, (req, res) => {
  try {
    const metrics = aggregateMetrics();
    res.json({ success: true, metrics });
  } catch (err) {
    console.error('Metrics aggregation error:', err);
    res.status(500).json({ success: false, error: 'Failed to aggregate admin metrics' });
  }
});

router.post('/', authenticateToken, (req, res) => {
  try {
    const metrics = aggregateMetrics();
    res.json({ success: true, metrics });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to aggregate admin metrics' });
  }
});

export default router;
