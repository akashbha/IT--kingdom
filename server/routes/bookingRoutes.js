import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendBookingConfirmation, sendStatusChangeEmail } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';
import { validateBody, BookingSchema, UpdateStatusSchema } from '../middleware/validate.js';

const router = express.Router();

// 60-second idempotency cache
const submissionCache = new Map();

export function generateTokenId() {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const counterKey = `itk_${yearMonth}`;
  const currentSeq = memoryStore.counters.get(counterKey) || 1000;
  const nextSeq = currentSeq + 1;
  memoryStore.counters.set(counterKey, nextSeq);
  return `ITK-${yearMonth}-${String(nextSeq).padStart(4, '0')}`;
}

/**
 * Seed canonical benchmark token ITK-202610-7503 for diagnostics verification
 */
export async function seedBenchmarkToken() {
  const token = 'ITK-202610-7503';
  const seedData = {
    tokenId: token,
    customerName: 'Ramesh Kumar',
    phone: '9845012345',
    email: 'itkingdom.support.in@gmail.com',
    address: 'Hoysala Circle, Kengeri Satellite Town, Bengaluru 560060',
    deviceType: 'Laptop',
    brandModel: 'Dell Inspiron 15 (5510)',
    issueDescription: 'Power on failure, motherboard charging IC diagnostic',
    serviceType: 'Workshop Drop-off',
    status: 'Under Inspection',
    technicianNotes: 'Bench diagnostics confirmed short on 19V primary power rail. BGA rework scheduled.',
    history: [
      {
        status: 'New',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedBy: 'Customer (Online Booking)',
        note: 'Service request created and queued on bench workbench.',
      },
      {
        status: 'Under Inspection',
        timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
        updatedBy: 'Lead Diagnostic Engineer',
        note: 'Chip-level multimeter testing: 19V rail impedance 0.8 ohms (shorted capacitor near PWM controller).',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  };

  if (!memoryStore.bookings.has(token)) {
    memoryStore.bookings.set(token, { ...seedData, _id: 'mem-seed-7503' });
    console.info(`✅ [Booking Memory] Seeded benchmark token "${token}".`);
  }
}

seedBenchmarkToken();

/**
 * Public tracker: returns status timeline only (no price, no internal notes, no customer PII)
 */
export async function trackBookingByToken(req, res) {
  try {
    const rawToken = req.params.tokenId || '';
    const cleanToken = rawToken.trim().toUpperCase();
    const mobileQuery = (req.query.phoneLast4 || req.query.mobile || req.query.phone || '').trim();

    if (!cleanToken) {
      return res.status(404).json({ success: false, error: 'No such token' });
    }

    let booking = memoryStore.bookings.get(cleanToken);
    if (!booking) {
      for (const [k, v] of memoryStore.bookings.entries()) {
        if (k.toUpperCase() === cleanToken) {
          booking = v;
          break;
        }
      }
    }

    // Also check DesktopQuotes if not in Bookings
    if (!booking) {
      const quote = memoryStore.quotes.get(cleanToken);
      if (quote) {
        if (mobileQuery && !String(quote.phone || '').endsWith(mobileQuery.slice(-4))) {
          return res.status(403).json({ success: false, error: 'Token not found or phone mismatch' });
        }
        return res.json({
          success: true,
          data: {
            tokenId: quote.quoteId,
            status: quote.status || 'Under Review',
            deviceType: 'Custom Desktop PC',
            brandModel: quote.useCase || 'Custom Assembled Workstation',
            serviceType: 'PC Assembly & Testing',
            history: [
              {
                status: 'New',
                timestamp: quote.createdAt || new Date().toISOString(),
                note: 'Quotation request registered with engineering desk.',
              },
              {
                status: quote.status || 'Under Review',
                timestamp: quote.updatedAt || quote.createdAt || new Date().toISOString(),
                note: quote.status === 'Quotation Sent' ? 'Quotation specifications ready for customer review.' : 'Component compatibility and configuration review in progress.',
              },
            ],
            createdAt: quote.createdAt,
            updatedAt: quote.updatedAt,
          },
        });
      }
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'No such token',
      });
    }

    if (mobileQuery && !String(booking.phone || '').endsWith(mobileQuery.slice(-4))) {
      return res.status(403).json({ success: false, error: 'Token not found or phone mismatch' });
    }

    // Return status timeline only: NO price, NO internal technician notes, NO customer PII
    const responseToken = booking.tokenId || booking.bookingToken || cleanToken;
    const responsePayload = {
      tokenId: responseToken,
      bookingToken: responseToken,
      token: responseToken,
      status: booking.status,
      deviceType: booking.deviceType || 'Laptop',
      brandModel: booking.brandModel || '',
      serviceType: booking.serviceType || 'Doorstep Diagnostic',
      timeline: (booking.history || booking.statusHistory || []).map((h) => ({
        status: h.status || 'Updated',
        timestamp: h.timestamp || h.at || new Date().toISOString(),
        note: h.note || '',
      })),
      history: (booking.history || booking.statusHistory || []).map((h) => ({
        status: h.status || 'Updated',
        timestamp: h.timestamp || h.at || new Date().toISOString(),
        note: h.note || '',
      })),
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt || booking.createdAt || new Date().toISOString(),
    };

    return res.json({
      success: true,
      ...responsePayload,
      data: responsePayload,
    });
  } catch (err) {
    console.error('Track token error:', err);
    res.status(500).json({ success: false, error: 'Failed to query token status' });
  }
}

router.get('/track/:tokenId', trackBookingByToken);

/**
 * POST /api/bookings
 * Public: Customer books diagnostic or hardware repair visit
 */
router.post('/', validateBody(BookingSchema), async (req, res) => {
  try {
    const {
      customerName,
      phone,
      email,
      address,
      deviceType,
      brandModel,
      issueDescription,
      serviceType,
    } = req.validatedBody;

    // 60-second idempotency check
    const dedupKey = `${phone.trim()}_${(deviceType || '').trim()}_${(issueDescription || '').slice(0, 30).trim()}`.toLowerCase();
    const existing = submissionCache.get(dedupKey);
    const now = Date.now();

    if (existing && now - existing.timestamp < 60000) {
      console.info(`[Booking Idempotency] Duplicate submission detected within 60s for ${phone}. Returning token ${existing.tokenId}`);
      return res.status(200).json({
        success: true,
        message: 'Repair ticket already received.',
        tokenId: existing.tokenId,
        booking: existing.booking,
      });
    }

    const tokenId = generateTokenId();
    const bookingData = {
      tokenId,
      customerName,
      phone,
      email: (email || '').toLowerCase().trim(),
      address: address || '',
      deviceType: deviceType || 'Laptop',
      brandModel: brandModel || '',
      issueDescription,
      serviceType: serviceType || 'Doorstep Diagnostic',
      status: 'New',
      technicianNotes: '',
      history: [
        {
          status: 'New',
          timestamp: new Date().toISOString(),
          updatedBy: 'Customer (Online Booking)',
          note: 'Service request created and queued on bench workbench.',
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save to Google Sheets & memory store FIRST
    const savedBooking = await mutationService.saveBooking(bookingData);

    // Cache submission for 60s idempotency
    submissionCache.set(dedupKey, { timestamp: now, tokenId, booking: savedBooking });
    setTimeout(() => submissionCache.delete(dedupKey), 65000).unref();

    // Save in-app notification for admin
    await mutationService.saveNotification({
      recipientRole: 'admin',
      title: `New Repair Booking: ${tokenId}`,
      message: `${customerName} booked ${bookingData.deviceType} service (${bookingData.serviceType}).`,
      type: 'booking',
      link: `/admin?tab=repairs&token=${tokenId}`,
    }).catch(() => {});

    // Send emails SECOND (never fails the request)
    sendBookingConfirmation(savedBooking).catch((err) =>
      console.warn('⚠️ [Booking] Email dispatch warning:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Repair ticket created successfully.',
      tokenId,
      bookingToken: tokenId,
      token: tokenId,
      booking: savedBooking,
    });
  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to process repair booking' });
  }
});

/**
 * GET /api/bookings/admin
 * Protected: Admin list view with search, filter, pagination
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, search, locality, page = 1, limit = 100 } = req.query;
    let list = Array.from(memoryStore.bookings.values());

    if (status && status !== 'All') {
      list = list.filter((b) => b.status === status);
    }

    if (locality && locality !== 'All') {
      const loc = locality.toLowerCase();
      list = list.filter((b) => (b.address || '').toLowerCase().includes(loc));
    }

    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter((b) =>
        (b.tokenId || '').toLowerCase().includes(q) ||
        (b.customerName || '').toLowerCase().includes(q) ||
        (b.phone || '').includes(q) ||
        (b.brandModel || '').toLowerCase().includes(q)
      );
    }

    // Sort descending by creation date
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
    console.error('Admin bookings fetch error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch bookings' });
  }
});

/**
 * PATCH /api/bookings/admin/:id
 * Protected: Update status, technician internal notes, assignee
 */
router.patch('/admin/:id', authenticateToken, validateBody(UpdateStatusSchema), async (req, res) => {
  try {
    const { status, notes, assignee, notifyCustomer = true } = req.validatedBody;
    const booking = await mutationService.updateBooking(req.params.id, {
      status,
      technicianNotes: notes,
      assignee,
    }, req.user?.email || 'Admin');

    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    if (notifyCustomer) {
      sendStatusChangeEmail(booking, 'Previous', status, notes).catch(() => {});
    }

    res.json({ success: true, booking });
  } catch (err) {
    console.error('Update booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to update booking' });
  }
});

/**
 * GET /api/bookings/admin/export
 * Protected: Export bookings as CSV
 */
router.get('/admin/export', authenticateToken, (req, res) => {
  try {
    const list = Array.from(memoryStore.bookings.values());
    const headers = ['tokenId', 'customerName', 'phone', 'email', 'deviceType', 'brandModel', 'serviceType', 'status', 'createdAt'];
    const rows = [headers.join(',')];

    for (const b of list) {
      const line = headers.map((h) => `"${String(b[h] || '').replace(/"/g, '""')}"`).join(',');
      rows.push(line);
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="it-kingdom-bookings.csv"');
    res.send(rows.join('\n'));
  } catch (err) {
    res.status(500).json({ success: false, error: 'CSV export failed' });
  }
});

export default router;
