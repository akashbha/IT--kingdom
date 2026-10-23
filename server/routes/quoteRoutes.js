import express from 'express';
import { DesktopQuote } from '../models/DesktopQuote.js';
import { Counter } from '../models/Counter.js';
import { Notification } from '../models/Notification.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken, rateLimiter } from '../middleware/auth.js';
import { sendDesktopQuoteAlert, sendDesktopQuoteStatusChangeEmail } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';

const router = express.Router();

/**
 * Generate atomic, sequential quoteId in format PCQ-YYYYMM-XXXX
 * Uses atomic findOneAndUpdate on Counter collection, or memory sequence
 */
async function generateAtomicQuoteId() {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const counterKey = `quote_${yearMonth}`;

  if (isDbConnected()) {
    try {
      const counter = await Counter.findByIdAndUpdate(
        counterKey,
        { $inc: { seq: 1 } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      const seqNumber = counter.seq || 1000;
      return `PCQ-${yearMonth}-${String(seqNumber).padStart(4, '0')}`;
    } catch (err) {
      console.warn('[QuoteId] Counter collection increment error, falling back to retry loop:', err.message);
      // Unique-index retry loop
      let attempt = 0;
      while (attempt < 10) {
        attempt++;
        const rand = Math.floor(1000 + Math.random() * 9000);
        const candidate = `PCQ-${yearMonth}-${rand}`;
        const exists = await DesktopQuote.exists({ quoteId: candidate });
        if (!exists) return candidate;
      }
    }
  }

  // In-memory counter store fallback
  const currentSeq = memoryStore.counters.get(counterKey) || 1000;
  const nextSeq = currentSeq + 1;
  memoryStore.counters.set(counterKey, nextSeq);
  return `PCQ-${yearMonth}-${String(nextSeq).padStart(4, '0')}`;
}

/**
 * POST /api/desktop-quotes
 * Public: Customer submits assembled PC quotation specification
 */
router.post('/', rateLimiter({ maxRequests: 20 }), async (req, res) => {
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
    const rawPhone = (phone || '').trim().replace(/\D/g, '');
    const cleanPhone = rawPhone.length === 12 && rawPhone.startsWith('91') ? rawPhone.slice(2) : rawPhone;
    const finalEmail = (email || '').trim().toLowerCase();

    // 1. Rigorous server-side validation
    if (!finalName) {
      return res.status(400).json({ success: false, error: 'Full name is required.' });
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid 10-digit Indian mobile number (e.g. 9845012345).',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email address.',
      });
    }

    const finalUseCase = (useCase || 'General Office & Multitasking').trim();
    const finalBudgetRange = (budgetRange || budgetTier || 'Standard').trim();

    // 2. Duplicate detection & idempotency (within 60 seconds)
    const sixtySecondsAgo = new Date(Date.now() - 60000);
    let existingDuplicate = null;

    if (isDbConnected()) {
      existingDuplicate = await DesktopQuote.findOne({
        phone: cleanPhone,
        useCase: finalUseCase,
        createdAt: { $gte: sixtySecondsAgo },
      });
    } else {
      for (const q of memoryStore.quotes.values()) {
        if (
          q.phone === cleanPhone &&
          q.useCase === finalUseCase &&
          new Date(q.createdAt) >= sixtySecondsAgo
        ) {
          existingDuplicate = q;
          break;
        }
      }
    }

    if (existingDuplicate) {
      console.info(`[Quote Deduplication] Returning existing quote #${existingDuplicate.quoteId} for ${cleanPhone}`);
      const plainExisting = existingDuplicate.toObject ? existingDuplicate.toObject() : existingDuplicate;
      return res.status(200).json({
        success: true,
        deduplicated: true,
        message: 'Quotation request already received and acknowledged.',
        quoteId: plainExisting.quoteId,
        data: plainExisting,
        quote: plainExisting,
      });
    }

    // 3. Generate atomic quoteId
    const quoteId = await generateAtomicQuoteId();

    const quoteData = {
      quoteId,
      customerName: finalName,
      phone: cleanPhone,
      email: finalEmail,
      companyName: (companyName || '').trim(),
      location: (location || 'Bengaluru').trim(),
      useCase: finalUseCase,
      budgetTier: (budgetTier || '').trim(),
      budgetRange: finalBudgetRange,
      quantity: Math.max(1, Number(quantity) || 1),
      components: {
        cpu: (components.cpu || '').trim(),
        motherboard: (components.motherboard || '').trim(),
        ram: (components.ram || '').trim(),
        storage: (components.storage || '').trim(),
        secondaryStorage: (components.secondaryStorage || '').trim(),
        gpu: (components.gpu || '').trim(),
        psu: (components.psu || '').trim(),
        cabinet: (components.cabinet || '').trim(),
        cooler: (components.cooler || '').trim(),
        monitor: (components.monitor || '').trim(),
        peripherals: (components.peripherals || '').trim(),
        networking: (components.networking || '').trim(),
        os: (components.os || '').trim(),
        productivity: (components.productivity || '').trim(),
        warrantyCare: (components.warrantyCare || '').trim(),
        fulfillment: (components.fulfillment || '').trim(),
      },
      specialRequirements: (specialRequirements || '').trim(),
      gstin: (gstin || '').trim(),
      status: 'New',
      estimatedTotal: null,
      adminNotes: '',
      pdfDriveUrl: '',
      history: [
        {
          status: 'New',
          at: new Date(),
          by: 'customer',
          note: 'Customer submitted custom PC specification.',
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // 4. Central mutation orchestrator (MongoDB + Google Sheet DesktopQuotes tab)
    const savedQuote = await mutationService.saveQuote(quoteData);

    // 5. Create persistent in-app admin alert
    if (isDbConnected()) {
      await Notification.create({
        recipientRole: 'admin',
        title: `New PC Quote: ${quoteId}`,
        message: `${finalName} requested custom build (${quoteData.useCase} · ${quoteData.budgetRange}).`,
        type: 'quote',
        link: `/admin?tab=desktop_quotes&q=${quoteId}`,
      }).catch(() => {});
    }

    // 6. Dual email alert (Customer receipt + Owner copy)
    sendDesktopQuoteAlert(savedQuote).catch((err) =>
      console.warn('⚠️ [Quote] Dual email dispatch warning:', err.message)
    );

    const plainSaved = savedQuote.toObject ? savedQuote.toObject() : savedQuote;

    return res.status(201).json({
      success: true,
      message: 'Quotation request submitted successfully.',
      quoteId,
      data: plainSaved,
      quote: plainSaved,
    });
  } catch (err) {
    console.error('Create quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to process quotation request', details: err.message });
  }
});

/**
 * GET /api/desktop-quotes/track/:quoteId
 * Public (No JWT required): Query custom PC quote status by reference ID
 */
router.get('/track/:quoteId', async (req, res) => {
  try {
    const rawQuoteId = req.params.quoteId || '';
    const cleanQuoteId = rawQuoteId.trim().toUpperCase();

    if (!cleanQuoteId) {
      return res.status(404).json({ success: false, error: 'Quote reference is required' });
    }

    let quote = null;
    if (isDbConnected()) {
      quote = await DesktopQuote.findOne({ quoteId: cleanQuoteId });
    } else {
      quote = memoryStore.quotes.get(cleanQuoteId);
      if (!quote) {
        for (const [k, v] of memoryStore.quotes.entries()) {
          if (k.toUpperCase() === cleanQuoteId) {
            quote = v;
            break;
          }
        }
      }
    }

    if (!quote) {
      return res.status(404).json({ success: false, error: 'No such quote reference' });
    }

    const plain = quote.toObject ? quote.toObject() : quote;

    return res.json({
      success: true,
      data: {
        quoteId: plain.quoteId,
        status: plain.status || 'New',
        customerName: plain.customerName,
        phone: plain.phone,
        email: plain.email,
        companyName: plain.companyName || '',
        location: plain.location || '',
        useCase: plain.useCase || '',
        budgetTier: plain.budgetTier || '',
        budgetRange: plain.budgetRange || '',
        quantity: plain.quantity || 1,
        components: plain.components || {},
        specialRequirements: plain.specialRequirements || '',
        gstin: plain.gstin || '',
        estimatedTotal: plain.estimatedTotal,
        adminNotes: plain.adminNotes || '',
        pdfDriveUrl: plain.pdfDriveUrl || '',
        history: plain.history && plain.history.length > 0 ? plain.history : [
          { status: plain.status || 'New', at: plain.createdAt, by: 'customer', note: 'Quote requested' }
        ],
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt || plain.createdAt,
      },
    });
  } catch (err) {
    console.error('Track desktop quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to query quote status' });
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
          { useCase: { $regex: search, $options: 'i' } },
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
            q.phone?.includes(s) ||
            q.useCase?.toLowerCase().includes(s)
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
 * Protected: Update quotation status, estimated pricing, notes & notify customer
 */
router.patch('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, estimatedTotal, adminNotes, pdfDriveUrl, notify = true } = req.body;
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

    if (!quote) return res.status(404).json({ success: false, error: `Quotation #${cleanId} not found` });

    const oldStatus = quote.status || 'New';
    const newStatus = status || oldStatus;

    if (status) quote.status = status;
    if (estimatedTotal !== undefined) quote.estimatedTotal = Number(estimatedTotal);
    if (adminNotes !== undefined) quote.adminNotes = adminNotes;
    if (pdfDriveUrl !== undefined) quote.pdfDriveUrl = pdfDriveUrl;
    quote.updatedAt = new Date();

    if (!Array.isArray(quote.history)) {
      quote.history = [];
    }

    quote.history.push({
      status: newStatus,
      at: new Date(),
      by: req.user?.email || 'admin',
      note: adminNotes || `Status updated to ${newStatus}`,
    });

    const plain = quote.toObject ? quote.toObject() : quote;
    await mutationService.saveQuote(plain);

    // If notify is true, send dual email on status change
    if (notify !== false) {
      sendDesktopQuoteStatusChangeEmail(
        plain,
        oldStatus,
        newStatus,
        adminNotes || '',
        pdfDriveUrl || plain.pdfDriveUrl || ''
      ).catch((err) => console.warn('⚠️ [Quote] Status update email warning:', err.message));
    }

    return res.json({
      success: true,
      message: `Quote #${quote.quoteId} updated to '${newStatus}'`,
      data: plain,
      quote: plain,
    });
  } catch (err) {
    console.error('Update quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to update quotation' });
  }
});

export default router;
