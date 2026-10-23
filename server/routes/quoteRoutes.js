import express from 'express';
import { DesktopQuote } from '../models/DesktopQuote.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken, rateLimiter } from '../middleware/auth.js';
import { sendDesktopQuoteAlert } from '../services/emailService.js';

const router = express.Router();

function generateQuoteId() {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `PCQ-${yearMonth}-${randomSuffix}`;
}

/**
 * POST /api/desktop-quotes
 * Public: Customer submits assembled PC quotation specification
 */
router.post('/', rateLimiter({ maxRequests: 8 }), async (req, res) => {
  try {
    const {
      customerName,
      name,
      phone,
      email,
      companyName,
      location,
      useCase,
      budgetTier,
      budgetRange,
      quantity = 1,
      components = {},
      specialRequirements,
      gstin,
    } = req.body;

    const finalName = (customerName || name || '').trim();
    const finalPhone = (phone || '').trim();
    const finalEmail = (email || '').trim().toLowerCase();

    if (!finalName || !finalPhone || !finalEmail) {
      return res.status(400).json({
        success: false,
        error: 'Customer name, phone number, and email address are required.',
      });
    }

    const quoteId = generateQuoteId();
    const quoteData = {
      quoteId,
      customerName: finalName,
      phone: finalPhone,
      email: finalEmail,
      companyName: (companyName || '').trim(),
      location: (location || '').trim(),
      useCase: (useCase || 'General Office & Multitasking').trim(),
      budgetTier: (budgetTier || '').trim(),
      budgetRange: (budgetRange || 'Standard').trim(),
      quantity: Number(quantity) || 1,
      components: {
        cpu: components.cpu || '',
        motherboard: components.motherboard || '',
        ram: components.ram || '',
        storage: components.storage || '',
        secondaryStorage: components.secondaryStorage || '',
        gpu: components.gpu || '',
        psu: components.psu || '',
        cabinet: components.cabinet || '',
        cooler: components.cooler || '',
        monitor: components.monitor || '',
        peripherals: components.peripherals || '',
        networking: components.networking || '',
        os: components.os || '',
        productivity: components.productivity || '',
        warrantyCare: components.warrantyCare || '',
        fulfillment: components.fulfillment || '',
      },
      specialRequirements: (specialRequirements || '').trim(),
      gstin: (gstin || '').trim(),
      status: 'New',
      estimatedTotal: 0,
      adminNotes: '',
      createdAt: new Date(),
    };

    let savedQuote = null;

    if (isDbConnected()) {
      savedQuote = await DesktopQuote.create(quoteData);
      await Notification.create({
        recipientRole: 'admin',
        title: `New PC Quote: ${quoteId}`,
        message: `${finalName} requested quote for ${quoteData.useCase} (${quoteData.budgetRange}).`,
        type: 'quote',
        link: `/admin?tab=desktop_quotes&id=${quoteId}`,
      }).catch(() => {});
    } else {
      savedQuote = { ...quoteData, _id: `mem-quote-${Date.now()}` };
      memoryStore.quotes.set(quoteId, savedQuote);
      memoryStore.notifications.set(`notif-${Date.now()}`, {
        _id: `notif-${Date.now()}`,
        recipientRole: 'admin',
        title: `New PC Quote: ${quoteId}`,
        message: `${finalName} requested quotation for ${quoteData.useCase}.`,
        type: 'quote',
        isRead: false,
        createdAt: new Date(),
      });
    }

    // Dispatch email notifications asynchronously
    sendDesktopQuoteAlert(savedQuote).catch((err) =>
      console.warn('⚠️ [Quote] Email alert error:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Quotation request recorded securely.',
      quoteId,
      quote: savedQuote,
    });
  } catch (err) {
    console.error('Create quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to record custom desktop quote' });
  }
});

/**
 * GET /api/admin/desktop-quotes
 * Protected: Admin PC quotation requests list
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 25 } = req.query;

    if (isDbConnected()) {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (search) {
        query.$or = [
          { quoteId: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ];
      }

      const total = await DesktopQuote.countDocuments(query);
      const items = await DesktopQuote.find(query)
        .sort({ createdAt: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));

      return res.json({
        success: true,
        items,
        total,
        page: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
      });
    } else {
      let all = Array.from(memoryStore.quotes.values());
      if (status && status !== 'All') all = all.filter((q) => q.status === status);
      if (search) {
        const s = search.toLowerCase();
        all = all.filter(
          (q) =>
            q.quoteId?.toLowerCase().includes(s) ||
            q.customerName?.toLowerCase().includes(s) ||
            q.phone?.includes(s)
        );
      }
      return res.json({ success: true, items: all.reverse(), total: all.length, page: 1, totalPages: 1 });
    }
  } catch (err) {
    console.error('Admin quote list error:', err);
    res.status(500).json({ success: false, error: 'Failed to load quotations' });
  }
});

/**
 * PATCH /api/admin/desktop-quotes/:id
 * Protected: Update quotation status and estimated pricing
 */
router.patch('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, estimatedTotal, adminNotes } = req.body;

    if (isDbConnected()) {
      const quote = await DesktopQuote.findById(id) || await DesktopQuote.findOne({ quoteId: id });
      if (!quote) return res.status(404).json({ success: false, error: 'Quotation not found' });

      if (status) quote.status = status;
      if (estimatedTotal !== undefined) quote.estimatedTotal = Number(estimatedTotal);
      if (adminNotes !== undefined) quote.adminNotes = adminNotes;

      await quote.save();

      await AuditLog.create({
        actorEmail: req.user.email,
        action: 'UPDATE_PC_QUOTE',
        entityType: 'DesktopQuote',
        entityId: String(quote._id),
        details: { status, estimatedTotal },
      }).catch(() => {});

      return res.json({ success: true, quote });
    } else {
      let quote = memoryStore.quotes.get(id);
      if (!quote) {
        for (const item of memoryStore.quotes.values()) {
          if (item._id === id || item.quoteId === id) {
            quote = item;
            break;
          }
        }
      }
      if (!quote) return res.status(404).json({ success: false, error: 'Quotation not found' });

      if (status) quote.status = status;
      if (estimatedTotal !== undefined) quote.estimatedTotal = Number(estimatedTotal);
      if (adminNotes !== undefined) quote.adminNotes = adminNotes;

      return res.json({ success: true, quote });
    }
  } catch (err) {
    console.error('Update quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to update quotation' });
  }
});

export default router;
