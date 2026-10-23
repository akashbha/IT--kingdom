import express from 'express';
import { DesktopQuote } from '../models/DesktopQuote.js';
import { Notification } from '../models/Notification.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken, rateLimiter } from '../middleware/auth.js';
import { sendDesktopQuoteAlert, sendQuotationFinalizedEmail } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';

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
router.post('/', rateLimiter({ maxRequests: 10 }), async (req, res) => {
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

    const savedQuote = await mutationService.saveQuote(quoteData);

    if (isDbConnected()) {
      await Notification.create({
        recipientRole: 'admin',
        title: `New PC Quote: ${quoteId}`,
        message: `${finalName} requested quote for ${quoteData.useCase} (${quoteData.budgetRange}).`,
        type: 'quote',
        link: `/admin?tab=desktop_quotes&id=${quoteId}`,
      }).catch(() => {});
    }

    // Dual email alert (Customer receipt + Owner copy)
    sendDesktopQuoteAlert(savedQuote).catch((err) =>
      console.warn('⚠️ [Quote] Email alert error:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Quotation request submitted successfully.',
      quoteId,
      quote: savedQuote,
    });
  } catch (err) {
    console.error('Create quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to process quotation request', details: err.message });
  }
});

/**
 * GET /api/desktop-quotes/admin
 * Protected: Admin list view
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 100 } = req.query;

    if (isDbConnected()) {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (search) {
        query.$or = [
          { quoteId: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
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

      return res.json({
        success: true,
        items: all.reverse(),
        total: all.length,
        page: 1,
        totalPages: 1,
      });
    }
  } catch (err) {
    console.error('Admin quotes list error:', err);
    res.status(500).json({ success: false, error: 'Failed to load quotations' });
  }
});

/**
 * PATCH /api/desktop-quotes/admin/:id
 * Protected: Update quotation status and estimated pricing
 */
router.patch('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, estimatedTotal, adminNotes, pdfDriveUrl } = req.body;
    const cleanId = String(id).trim();

    let quote = null;
    if (isDbConnected()) {
      if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
        quote = await DesktopQuote.findById(cleanId);
      }
      if (!quote) {
        quote = await DesktopQuote.findOne({
          $or: [
            { quoteId: cleanId.toUpperCase() },
            { phone: cleanId },
          ],
        });
      }
    } else {
      for (const [k, v] of memoryStore.quotes.entries()) {
        if (k.toUpperCase() === cleanId.toUpperCase() || v._id === cleanId || v.phone === cleanId) {
          quote = v;
          break;
        }
      }
    }

    if (!quote) return res.status(404).json({ success: false, error: 'Quotation not found' });

    if (status) quote.status = status;
    if (estimatedTotal !== undefined) quote.estimatedTotal = Number(estimatedTotal);
    if (adminNotes !== undefined) quote.adminNotes = adminNotes;

    await mutationService.saveQuote(quote.toObject ? quote.toObject() : quote);

    // If quotation status was marked Sent or PDF provided, dispatch email
    if (status === 'Sent' || status === 'Quoted' || pdfDriveUrl) {
      sendQuotationFinalizedEmail(quote, pdfDriveUrl).catch(() => {});
    }

    return res.json({ success: true, quote });
  } catch (err) {
    console.error('Update quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to update quotation' });
  }
});

export default router;
