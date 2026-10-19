import { Router, Response } from 'express';
import { store } from '../data/store.js';
import { requireAdminAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// Protect ALL admin routes with server-side authentication
router.use(requireAdminAuth);

// GET /api/admin/overview - Live business metrics
router.get('/overview', (req: AuthenticatedRequest, res: Response) => {
  try {
    const overview = store.getAnalyticsOverview();
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      admin: req.adminUser,
      data: overview,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to compute analytics overview', details: err?.message });
  }
});

// GET /api/admin/audit-logs - Immutable administrative audit logs
router.get('/audit-logs', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const logs = store.getAuditLogs();
    res.json(logs);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve audit logs' });
  }
});

// GET /api/admin/customers - Aggregated customer intelligence
router.get('/customers', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const customers = store.getCustomers();
    res.json(customers);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve customers' });
  }
});

// INVENTORY
// GET /api/admin/inventory/movements - Stock movement history
router.get('/inventory/movements', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const movements = store.getStockMovements();
    res.json(movements);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve stock movements' });
  }
});

// POST /api/admin/inventory/adjust - Stock adjustment (+/-)
router.post('/inventory/adjust', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { productId, delta, reason, notes } = req.body;
    if (!productId || typeof delta !== 'number' || !reason) {
      return res.status(400).json({ error: 'productId, delta (number), and reason are required' });
    }

    const result = store.adjustStock(
      productId,
      delta,
      reason,
      notes || '',
      req.adminUser || 'Admin Superuser'
    );

    if (!result) {
      return res.status(404).json({ error: `Product ${productId} not found` });
    }

    res.json({
      success: true,
      product: result.product,
      movement: result.movement,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to adjust stock', details: err?.message });
  }
});

// LEADS
// GET /api/admin/leads
router.get('/leads', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const leads = store.getLeads();
    res.json(leads);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve leads' });
  }
});

// POST /api/admin/leads
router.post('/leads', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, phone, email, company, source, serviceCategory, status, priority, followUpDate, assignedTo, notes, estimatedValue } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required for lead creation' });
    }

    const lead = store.createLead({
      name,
      phone,
      email,
      company,
      source: source || 'direct',
      serviceCategory,
      status: status || 'NEW',
      priority: priority || 'NORMAL',
      followUpDate,
      assignedTo,
      notes: notes || '',
      estimatedValue: Number(estimatedValue) || 0,
    }, req.adminUser);

    res.status(201).json(lead);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create lead' });
  }
});

// PATCH /api/admin/leads/:id
router.patch('/leads/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateLead(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: `Lead ${req.params.id} not found` });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update lead' });
  }
});

// DELETE /api/admin/leads/:id
router.delete('/leads/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const success = store.deleteLead(req.params.id, req.adminUser);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete lead' });
  }
});

// QUOTATIONS
// GET /api/admin/quotes
router.get('/quotes', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const quotes = store.getQuotes();
    res.json(quotes);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve quotations' });
  }
});

// POST /api/admin/quotes
router.post('/quotes', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { customerName, customerPhone, customerEmail, company, items, gstRate, validUntil, notes } = req.body;
    if (!customerName || !customerPhone || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Customer name, phone, and items are required' });
    }

    const calculatedSubtotal = items.reduce(
      (sum: number, it: any) => sum + (Number(it.unitPrice) || 0) * (Number(it.quantity) || 1),
      0
    );
    const rate = Number(gstRate) || 18;
    const calculatedGst = Math.round((calculatedSubtotal * rate) / 100);
    const calculatedTotal = calculatedSubtotal + calculatedGst;

    const quote = store.createQuote({
      customerName,
      customerPhone,
      customerEmail,
      company,
      items: items.map((it: any, idx: number) => ({
        id: it.id || `line-${idx + 1}`,
        description: it.description || 'Hardware / Service item',
        quantity: Number(it.quantity) || 1,
        unitPrice: Number(it.unitPrice) || 0,
        amount: (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0),
      })),
      subtotal: calculatedSubtotal,
      gstRate: rate,
      gstAmount: calculatedGst,
      totalAmount: calculatedTotal,
      validUntil: validUntil || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: req.body.status || 'DRAFT',
      notes: notes || '',
    }, req.adminUser);

    res.status(201).json(quote);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create quotation' });
  }
});

// PATCH /api/admin/quotes/:id
router.patch('/quotes/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateQuote(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: `Quotation ${req.params.id} not found` });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update quotation' });
  }
});

// POST /api/admin/quotes/:id/convert - Convert accepted quote to Sale
router.post('/quotes/:id/convert', (req: AuthenticatedRequest, res: Response) => {
  try {
    const order = store.convertQuoteToOrder(req.params.id, req.adminUser || 'Admin');
    if (!order) {
      return res.status(404).json({ error: `Quotation ${req.params.id} not found` });
    }
    res.json({
      success: true,
      message: 'Quotation successfully converted to Sales Order',
      order,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to convert quotation', details: err?.message });
  }
});

// DELETE /api/admin/quotes/:id
router.delete('/quotes/:id', (req: AuthenticatedRequest, res: Response) => {
  try {
    const success = store.deleteQuote(req.params.id, req.adminUser);
    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete quotation' });
  }
});

// SETTINGS
// GET /api/admin/settings
router.get('/settings', (_req: AuthenticatedRequest, res: Response) => {
  try {
    const settings = store.getSettings();
    res.json(settings);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve settings' });
  }
});

// PATCH /api/admin/settings
router.patch('/settings', (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateSettings(req.body, req.adminUser || 'Admin');
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
