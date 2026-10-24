import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendDesktopQuoteAlert, sendDesktopQuoteStatusChangeEmail } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';
import { validateBody, DesktopQuoteSchema, UpdateStatusSchema } from '../middleware/validate.js';

const router = express.Router();

const submissionCache = new Map();

/**
 * Generate sequential quoteId in format PCQ-YYYYMM-NNNN
 */
export function generateAtomicQuoteId() {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const counterKey = `quote_${yearMonth}`;
  const currentSeq = memoryStore.counters.get(counterKey) || 1000;
  const nextSeq = currentSeq + 1;
  memoryStore.counters.set(counterKey, nextSeq);
  return `PCQ-${yearMonth}-${String(nextSeq).padStart(4, '0')}`;
}

/**
 * POST /api/desktop-quotes
 * Public: Customer submits assembled PC quotation specification
 */
router.post('/', validateBody(DesktopQuoteSchema), async (req, res) => {
  try {
    const {
      customerName,
      phone,
      email,
      companyName,
      location,
      useCase,
      category = 'office-business',
      budget = '',
      warranty = '',
      delivery = '',
      quantity,
      components,
      specialRequirements,
      gstin,
    } = req.validatedBody;

    // 60-second idempotency check
    const dedupKey = `${phone.trim()}_${(useCase || '').trim()}`.toLowerCase();
    const existing = submissionCache.get(dedupKey);
    const now = Date.now();

    if (existing && now - existing.timestamp < 60000) {
      console.info(`[Quote Idempotency] Duplicate submission detected within 60s for ${phone}. Returning quote ${existing.quoteId}`);
      return res.status(200).json({
        success: true,
        message: 'Quotation request already registered.',
        quoteId: existing.quoteId,
        quote: existing.quote,
      });
    }

    const quoteId = generateAtomicQuoteId();

    // Determine canonical category slug
    let canonicalCategory = (category || components?.category || '').toLowerCase().trim();
    if (!['office-business', 'gaming-pc', 'design-workstation', 'bulk-corporate'].includes(canonicalCategory)) {
      const u = (useCase || '').toLowerCase();
      if (u.includes('game') || u.includes('gaming') || u.includes('fps')) {
        canonicalCategory = 'gaming-pc';
      } else if (u.includes('design') || u.includes('render') || u.includes('cad') || u.includes('workstation') || u.includes('video')) {
        canonicalCategory = 'design-workstation';
      } else if (u.includes('bulk') || u.includes('corporate') || u.includes('fleet') || Number(quantity) > 4) {
        canonicalCategory = 'bulk-corporate';
      } else {
        canonicalCategory = 'office-business';
      }
    }

    const quoteData = {
      quoteId,
      customerName,
      phone,
      email: (email || '').toLowerCase().trim(),
      companyName: companyName || '',
      location: location || '',
      useCase,
      category: canonicalCategory,
      budget: budget || components?.budget || '',
      warranty: warranty || components?.warrantyCare || components?.warranty || 'Standard manufacturer warranty',
      delivery: delivery || components?.fulfillment || components?.delivery || 'Delivery enquiry',
      quantity: Number(quantity) || 1,
      components: components || {},
      specialRequirements: specialRequirements || '',
      gstin: gstin || '',
      status: 'Under Review',
      adminNotes: '',
      adminNotificationStatus: 'pending',
      customerNotificationStatus: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save first
    const savedQuote = await mutationService.saveDesktopQuote(quoteData);

    submissionCache.set(dedupKey, { timestamp: now, quoteId, quote: savedQuote });
    setTimeout(() => submissionCache.delete(dedupKey), 65000).unref();

    // Notification
    await mutationService.saveNotification({
      recipientRole: 'admin',
      title: `New Custom PC Quote: ${quoteId}`,
      message: `${customerName} requested quote for ${useCase} (${quoteData.quantity} unit/s).`,
      type: 'quote',
      link: `/admin?tab=quotes&id=${quoteId}`,
    }).catch(() => {});

    // Send emails second & record notification statuses
    sendDesktopQuoteAlert(savedQuote)
      .then(async (result) => {
        if (result) {
          const updates = {};
          if (result.adminStatus) updates.adminNotificationStatus = result.adminStatus;
          if (result.customerStatus) updates.customerNotificationStatus = result.customerStatus;
          if (Object.keys(updates).length > 0) {
            await mutationService.updateDesktopQuote(quoteId, updates, 'System').catch(() => {});
          }
        }
      })
      .catch((err) =>
        console.warn('⚠️ [Quote] Email dispatch warning:', err.message)
      );

    return res.status(201).json({
      success: true,
      message: 'Desktop quotation request registered successfully.',
      quoteId,
      quote: savedQuote,
    });
  } catch (err) {
    console.error('Create desktop quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to process quotation request' });
  }
});

/**
 * GET /api/desktop-quotes/admin
 * Protected: Admin list quotes with filters
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, category, search, locality, page = 1, limit = 100 } = req.query;
    let list = Array.from(memoryStore.quotes.values());

    if (status && status !== 'All') {
      list = list.filter((q) => q.status === status);
    }

    if (category && category !== 'All') {
      const catLower = category.toLowerCase();
      list = list.filter((q) => {
        const qCat = (q.category || '').toLowerCase();
        const qUse = (q.useCase || '').toLowerCase();
        return qCat === catLower || qCat.includes(catLower) || qUse.includes(catLower);
      });
    }

    if (locality && locality !== 'All') {
      const loc = locality.toLowerCase();
      list = list.filter((q) => (q.location || '').toLowerCase().includes(loc));
    }

    if (search) {
      const s = String(search).toLowerCase();
      list = list.filter((q) =>
        (q.quoteId || '').toLowerCase().includes(s) ||
        (q.customerName || '').toLowerCase().includes(s) ||
        (q.phone || '').includes(s) ||
        (q.companyName || '').toLowerCase().includes(s)
      );
    }

    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const total = list.length;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const items = list.slice(startIndex, startIndex + limitNum);

    res.json({
      success: true,
      items,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    console.error('Admin quotes fetch error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch quotes' });
  }
});

/**
 * PATCH /api/desktop-quotes/admin/:id
 * Protected: Update status, admin internal notes, assignee
 */
router.patch('/admin/:id', authenticateToken, validateBody(UpdateStatusSchema), async (req, res) => {
  try {
    const { status, notes, adminNotes, pdfDriveUrl, assignee, notifyCustomer = true, notify } = req.validatedBody;
    const finalNotes = adminNotes !== undefined ? adminNotes : notes;
    const shouldNotify = notify !== undefined ? notify : notifyCustomer;

    const quote = await mutationService.updateDesktopQuote(req.params.id, {
      status,
      adminNotes: finalNotes,
      pdfDriveUrl,
      assignee,
    }, req.user?.email || 'Admin');

    if (!quote) {
      return res.status(404).json({ success: false, error: 'Quote not found' });
    }

    if (shouldNotify) {
      sendDesktopQuoteStatusChangeEmail(quote, 'Previous', status, finalNotes).catch(() => {});
    }

    res.json({ success: true, quote });
  } catch (err) {
    console.error('Update quote error:', err);
    res.status(500).json({ success: false, error: 'Failed to update quote' });
  }
});

/**
 * GET /api/desktop-quotes/admin/export
 * Protected: CSV export
 */
router.get('/admin/export', authenticateToken, (req, res) => {
  try {
    const list = Array.from(memoryStore.quotes.values());
    const headers = ['quoteId', 'customerName', 'phone', 'email', 'companyName', 'location', 'category', 'useCase', 'budget', 'quantity', 'warranty', 'delivery', 'status', 'adminNotificationStatus', 'customerNotificationStatus', 'createdAt'];
    const rows = [headers.join(',')];

    for (const q of list) {
      const line = headers.map((h) => `"${String(q[h] || '').replace(/"/g, '""')}"`).join(',');
      rows.push(line);
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="it-kingdom-desktop-quotes.csv"');
    res.send(rows.join('\n'));
  } catch (err) {
    res.status(500).json({ success: false, error: 'CSV export failed' });
  }
});

export default router;
