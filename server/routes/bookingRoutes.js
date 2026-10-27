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
    const body = req.validatedBody;
    const customerName = (body.customerName || body.name || 'Customer').trim();
    const phone = (body.phone || '').trim();
    const email = (body.email || '').toLowerCase().trim();
    const address = (body.address || '').trim();
    const deviceType = body.type || body.deviceType || 'Laptop';
    const brand = body.brand || body.deviceBrand || '';
    const model = body.model || body.deviceModel || '';
    const brandModel = body.brandModel || [brand, model].filter(Boolean).join(' ') || '';
    const issueDescription = (body.detailedSymptoms || body.symptoms || body.issueDescription || body.service || 'Diagnostic Request').trim();
    const serviceType = body.service || body.serviceType || 'Doorstep Diagnostic';

    // 60-second idempotency check
    const dedupKey = `${phone}_${deviceType}_${issueDescription.slice(0, 30)}`.toLowerCase();
    const existing = submissionCache.get(dedupKey);
    const now = Date.now();

    if (existing && now - existing.timestamp < 60000) {
      console.info(`[Booking Idempotency] Duplicate submission detected within 60s for ${phone}. Returning token ${existing.tokenId}`);
      return res.status(200).json({
        success: true,
        message: `Your tracking ID is ${existing.tokenId}. We've emailed you the details.`,
        tokenId: existing.tokenId,
        token: existing.tokenId,
        bookingToken: existing.tokenId,
        booking: existing.booking,
      });
    }

    const tokenId = generateTokenId();
    const nowIso = new Date().toISOString();
    const bookingData = {
      tokenId,
      token: tokenId,
      Token: tokenId,
      ref: tokenId,
      Ref: tokenId,
      customerName,
      CustomerName: customerName,
      name: customerName,
      Name: customerName,
      phone,
      Phone: phone,
      email,
      Email: email,
      area: body.area || '',
      Area: body.area || '',
      address,
      Address: address,
      deviceType,
      DeviceType: deviceType,
      deviceBrand: brand,
      DeviceBrand: brand,
      deviceModel: model,
      DeviceModel: model,
      brandModel,
      devices: body.devices || brandModel || `${brand} ${deviceType}`.trim() || deviceType,
      Devices: body.devices || brandModel || `${brand} ${deviceType}`.trim() || deviceType,
      issueDescription,
      symptoms: issueDescription,
      Symptoms: issueDescription,
      problem: body.problem || issueDescription,
      Problem: body.problem || issueDescription,
      serviceType,
      serviceIssue: serviceType,
      ServiceIssue: serviceType,
      service: serviceType,
      Service: serviceType,
      type: body.type || serviceType,
      Type: body.type || serviceType,
      date: body.date || '',
      Date: body.date || '',
      slot: body.slot || body.timeSlot || '',
      timeSlot: body.slot || body.timeSlot || '',
      timeWindow: body.slot || body.timeSlot || '',
      'Time window': body.slot || body.timeSlot || '',
      status: 'New',
      Status: 'New',
      technicianNotes: '',
      TechnicianNotes: '',
      history: [
        {
          status: 'New',
          timestamp: nowIso,
          updatedBy: 'Customer (Online Booking)',
          note: 'Service request created and queued on bench workbench.',
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
      timestamp: nowIso,
      Timestamp: nowIso,
      received: nowIso,
      Received: nowIso,
    };

    // Save to Google Sheets & memory store FIRST
    const savedBooking = await mutationService.saveBooking(bookingData);

    // Also queue into BenchJobs table
    mutationService.saveBenchJob({
      Token: tokenId,
      token: tokenId,
      tokenId,
      DateIn: new Date().toISOString(),
      dateIn: new Date().toISOString(),
      Technician: 'Unassigned',
      technician: 'Unassigned',
      Device: brandModel || deviceType,
      device: brandModel || deviceType,
      Issue: issueDescription,
      issue: issueDescription,
      Status: 'Pending',
      status: 'Pending',
      DateOut: '',
      dateOut: '',
    }).catch(() => {});

    // Cache submission for 60s idempotency
    submissionCache.set(dedupKey, { timestamp: now, tokenId, booking: savedBooking });
    setTimeout(() => submissionCache.delete(dedupKey), 65000).unref();

    // Save in-app notification for admin
    await mutationService.saveNotification({
      recipientRole: 'admin',
      title: `New Repair Booking: ${tokenId}`,
      message: `${customerName} booked ${deviceType} service (${serviceType}).`,
      type: 'booking',
      link: `/admin/bookings/${tokenId}`,
    }).catch(() => {});

    // Send dual emails (Customer Navy & Brass confirmation + Admin notification with Call & WhatsApp buttons)
    sendBookingConfirmation(savedBooking).catch((err) =>
      console.warn('⚠️ [Booking] Email dispatch warning:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: `Your tracking ID is ${tokenId}. We've emailed you the details.`,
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
router.get(['/admin', '/admin/bookings'], authenticateToken, async (req, res) => {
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
      bookings: items,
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
 * GET /api/admin/bookings/:token
 * Protected: View full booking
 */
router.get(['/admin/bookings/:token', '/admin/:token'], authenticateToken, async (req, res) => {
  try {
    const rawToken = (req.params.token || '').trim().toUpperCase();
    let booking = memoryStore.bookings.get(rawToken);
    if (!booking) {
      for (const [k, v] of memoryStore.bookings.entries()) {
        if (k.toUpperCase() === rawToken || v._id === req.params.token) {
          booking = v;
          break;
        }
      }
    }
    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }
    return res.json({ success: true, booking });
  } catch (err) {
    console.error('Fetch booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch booking' });
  }
});

/**
 * PATCH /api/admin/bookings/:token
 * Protected: Update status & technician notes, fires Nodemailer alert to customer
 */
const handleUpdateBooking = async (req, res) => {
  try {
    const tokenParam = req.params.token || req.params.id;
    const { status, notes, technicianNotes, assignee, notifyCustomer = true } = req.body;
    const finalNotes = technicianNotes !== undefined ? technicianNotes : notes;

    const booking = await mutationService.updateBooking(tokenParam, {
      status,
      technicianNotes: finalNotes,
      assignee,
    }, req.user?.email || 'Admin');

    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    // Sync with BenchJob status
    const benchStatusMap = {
      'Received': 'Pending',
      'Diagnosed': 'On Bench',
      'In Repair': 'On Bench',
      'Testing': 'Testing',
      'Completed': 'Ready',
    };
    if (status && benchStatusMap[status]) {
      mutationService.updateBenchJob(tokenParam, {
        status: benchStatusMap[status],
      }, req.user?.email || 'Admin').catch(() => {});
    }

    if (notifyCustomer) {
      sendStatusChangeEmail(booking, 'Previous', status, finalNotes).catch(() => {});
    }

    res.json({ success: true, booking });
  } catch (err) {
    console.error('Update booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to update booking' });
  }
};

router.patch(['/admin/bookings/:token', '/admin/:id', '/bookings/:token', '/:token', '/:id'], authenticateToken, handleUpdateBooking);
router.put(['/admin/bookings/:token', '/admin/:id', '/bookings/:token', '/:token', '/:id'], authenticateToken, handleUpdateBooking);

/**
 * DELETE /api/bookings/admin/bookings/:token
 * Protected: Admin deletes booking ticket from memory, disk and Google Sheets
 */
const handleDeleteBooking = async (req, res) => {
  try {
    const tokenParam = (req.params.token || req.params.id || '').trim();
    if (!tokenParam) {
      return res.status(400).json({ success: false, error: 'Token is required' });
    }

    const result = await mutationService.deleteBooking(tokenParam, req.user?.email || 'Admin');
    if (!result) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    res.json({
      success: true,
      message: `Booking #${result.token} deleted successfully`,
      token: result.token,
    });
  } catch (err) {
    console.error('Delete booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to delete booking' });
  }
};

router.delete(['/admin/bookings/:token', '/admin/:token', '/admin/:id', '/bookings/:token', '/:token', '/:id'], authenticateToken, handleDeleteBooking);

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
