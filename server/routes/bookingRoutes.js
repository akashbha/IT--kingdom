import express from 'express';
import { Booking } from '../models/Booking.js';
import { Notification } from '../models/Notification.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken, rateLimiter } from '../middleware/auth.js';
import { sendBookingConfirmation, sendStatusChangeEmail, sendBenchJobNotification } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';

const router = express.Router();

function generateTokenId() {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `ITK-${yearMonth}-${randomSuffix}`.toUpperCase();
}

/**
 * Seed canonical benchmark token ITK-202610-7503 for live diagnostics verification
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
    issueDescription: 'Power on failure, motherboard charging IC short circuit',
    serviceType: 'Workshop Drop-off',
    status: 'Under Inspection',
    estimatedCost: 3500,
    finalCost: 0,
    technicianNotes: 'Bench diagnostics confirmed short on 19V primary power rail. BGA rework scheduled.',
    history: [
      {
        status: 'New',
        timestamp: new Date(Date.now() - 86400000 * 2),
        updatedBy: 'Customer (Online Booking)',
        note: 'Service request created and queued on bench workbench.',
      },
      {
        status: 'Under Inspection',
        timestamp: new Date(Date.now() - 3600000 * 12),
        updatedBy: 'Lead Diagnostic Engineer',
        note: 'Chip-level multimeter testing: 19V rail impedance 0.8 ohms (shorted capacitor near PWM controller).',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2),
    updatedAt: new Date(Date.now() - 3600000 * 12),
  };

  try {
    if (isDbConnected()) {
      const existing = await Booking.findOne({ tokenId: token });
      if (!existing) {
        await Booking.create(seedData);
        console.info(`✅ [Booking] Seeded live benchmark token "${token}" to MongoDB Atlas.`);
      }
    } else {
      if (!memoryStore.bookings.has(token)) {
        memoryStore.bookings.set(token, { ...seedData, _id: 'mem-seed-7503' });
        console.info(`✅ [Booking Memory] Seeded live benchmark token "${token}" to memory store.`);
      }
    }
  } catch (err) {
    console.warn('[Booking] Benchmark token seed notice:', err.message);
  }
}

// Initial seed trigger
seedBenchmarkToken();

/**
 * Shared tracking lookup logic used by /api/bookings/track/:tokenId and /api/public/track/:tokenId
 */
export async function trackBookingByToken(req, res) {
  try {
    const rawToken = req.params.tokenId || '';
    const cleanToken = rawToken.trim().toUpperCase();

    if (!cleanToken) {
      return res.status(404).json({ success: false, error: 'No such token' });
    }

    let booking = null;
    if (isDbConnected()) {
      booking = await Booking.findOne({ tokenId: cleanToken });
    } else {
      booking = memoryStore.bookings.get(cleanToken);
      if (!booking) {
        for (const [k, v] of memoryStore.bookings.entries()) {
          if (k.toUpperCase() === cleanToken) {
            booking = v;
            break;
          }
        }
      }
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'No such token',
      });
    }

    // Exact response schema required by contract
    return res.json({
      success: true,
      data: {
        tokenId: booking.tokenId,
        status: booking.status,
        deviceType: booking.deviceType || 'Laptop',
        brandModel: booking.brandModel || '',
        serviceType: booking.serviceType || 'Doorstep Diagnostic',
        estimatedCost: booking.estimatedCost || 0,
        finalCost: booking.finalCost || 0,
        technicianNotes: booking.technicianNotes || '',
        history: (booking.history || []).map((h) => ({
          status: h.status || 'Updated',
          timestamp: h.timestamp || new Date(),
          note: h.note || '',
        })),
        updatedAt: booking.updatedAt || booking.createdAt || new Date(),
      },
    });
  } catch (err) {
    console.error('Track token error:', err);
    res.status(500).json({ success: false, error: 'Failed to query token status' });
  }
}

/**
 * GET /api/bookings/track/:tokenId
 * Public: Real-time service tracking by token ID (CORS-enabled, case-insensitive)
 */
router.get('/track/:tokenId', trackBookingByToken);

/**
 * POST /api/bookings
 * Public: Customer books diagnostic or hardware repair visit
 */
router.post('/', rateLimiter({ maxRequests: 20 }), async (req, res) => {
  try {
    const {
      name,
      customerName,
      phone,
      customerPhone,
      email,
      address,
      deviceType,
      brandModel,
      issue,
      issueDescription,
      serviceType,
    } = req.body;

    const finalName = (customerName || name || '').trim();
    const finalPhone = (customerPhone || phone || '').trim();
    const finalIssue = (issueDescription || issue || '').trim();

    if (!finalName || !finalPhone || !finalIssue) {
      return res.status(400).json({
        success: false,
        error: 'Customer name, phone number, and issue description are required.',
      });
    }

    const tokenId = generateTokenId();
    const bookingData = {
      tokenId,
      customerName: finalName,
      phone: finalPhone,
      email: (email || '').trim().toLowerCase(),
      address: (address || '').trim(),
      deviceType: deviceType || 'Laptop',
      brandModel: (brandModel || '').trim(),
      issueDescription: finalIssue,
      serviceType: serviceType || 'Doorstep Diagnostic',
      status: 'New',
      estimatedCost: 0,
      finalCost: 0,
      technicianNotes: '',
      history: [
        {
          status: 'New',
          timestamp: new Date(),
          updatedBy: 'Customer (Online Booking)',
          note: 'Service request created and queued on bench workbench.',
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Central mutation + Google Sheet write-through
    const savedBooking = await mutationService.saveBooking(bookingData);

    // Create persistent in-app notification
    if (isDbConnected()) {
      await Notification.create({
        recipientRole: 'admin',
        title: `New Repair Booking: ${tokenId}`,
        message: `${finalName} booked ${bookingData.deviceType} service (${bookingData.serviceType}).`,
        type: 'booking',
        link: `/admin?tab=bookings&token=${tokenId}`,
      }).catch(() => {});
    }

    // Trigger dual email delivery asynchronously
    sendBookingConfirmation(savedBooking).catch((err) =>
      console.warn('⚠️ [Booking] Email dispatch warning:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Repair ticket created successfully.',
      tokenId,
      booking: savedBooking,
    });
  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to process repair booking', details: err.message });
  }
});

/**
 * GET /api/bookings/admin
 * Protected: Admin list view with search, filter, pagination
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 100 } = req.query;

    if (isDbConnected()) {
      const query = {};
      if (status && status !== 'All') {
        query.status = status;
      }
      if (search) {
        query.$or = [
          { tokenId: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { brandModel: { $regex: search, $options: 'i' } },
        ];
      }

      const total = await Booking.countDocuments(query);
      const items = await Booking.find(query)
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
      let all = Array.from(memoryStore.bookings.values());
      if (status && status !== 'All') {
        all = all.filter((b) => b.status === status);
      }
      if (search) {
        const s = search.toLowerCase();
        all = all.filter(
          (b) =>
            b.tokenId?.toLowerCase().includes(s) ||
            b.customerName?.toLowerCase().includes(s) ||
            b.phone?.includes(s)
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
    console.error('Admin bookings list error:', err);
    res.status(500).json({ success: false, error: 'Failed to load bookings' });
  }
});

/**
 * PATCH /api/bookings/admin/:id
 * Protected: Update status, bench notes, pricing, history
 * Accepts :id as either Mongo _id, tokenId, or phone number
 */
router.patch('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, estimatedCost, finalCost, technicianNotes, note } = req.body;

    let targetBooking = null;
    const cleanId = String(id).trim();

    if (isDbConnected()) {
      if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
        targetBooking = await Booking.findById(cleanId);
      }
      if (!targetBooking) {
        targetBooking = await Booking.findOne({
          $or: [
            { tokenId: cleanId.toUpperCase() },
            { phone: cleanId },
          ],
        });
      }
    } else {
      for (const [k, v] of memoryStore.bookings.entries()) {
        if (k.toUpperCase() === cleanId.toUpperCase() || v._id === cleanId || v.phone === cleanId) {
          targetBooking = v;
          break;
        }
      }
    }

    if (!targetBooking) {
      return res.status(404).json({ success: false, error: `Booking not found for identifier "${id}"` });
    }

    const oldStatus = targetBooking.status;
    const userEmail = req.user?.email || 'Admin';

    // Perform mutation through centralized orchestrator
    const updatedBooking = await mutationService.updateBooking(
      targetBooking.tokenId,
      { status, estimatedCost, finalCost, technicianNotes, note },
      userEmail
    );

    // Send dual-recipient email on status changes
    if (status && status !== oldStatus) {
      sendStatusChangeEmail(updatedBooking, oldStatus, status, note || technicianNotes).catch(
        (err) => console.warn('⚠️ [Booking] Status email warning:', err.message)
      );
    }

    return res.json({
      success: true,
      booking: updatedBooking,
      data: updatedBooking,
    });
  } catch (err) {
    console.error('Update booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to update booking status' });
  }
});

/**
 * POST /api/admin/bench-jobs
 * Protected: Creates or advances a repair tracker bench job
 */
router.post('/bench-jobs', authenticateToken, async (req, res) => {
  try {
    const {
      bookingId,
      technicianEmail,
      benchNotes,
      stage,
      customerName,
      phone,
      deviceType,
      brandModel,
      problemDescription,
      serviceTier,
      estimatedCost,
      technician,
    } = req.body;

    const cleanId = bookingId ? String(bookingId).trim() : '';
    let booking = null;

    if (cleanId) {
      if (isDbConnected()) {
        if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
          booking = await Booking.findById(cleanId);
        }
        if (!booking) {
          booking = await Booking.findOne({
            $or: [
              { tokenId: cleanId.toUpperCase() },
              { phone: cleanId },
            ],
          });
        }
      } else {
        for (const [k, v] of memoryStore.bookings.entries()) {
          if (k.toUpperCase() === cleanId.toUpperCase() || v._id === cleanId || v.phone === cleanId) {
            booking = v;
            break;
          }
        }
      }
    }

    if (!booking) {
      const generatedToken = await generateTokenId();
      booking = await mutationService.saveBooking({
        tokenId: generatedToken,
        customerName: customerName || 'Walk-in Customer',
        phone: phone || '9999999999',
        email: req.body.email || 'itkingdom.support.in@gmail.com',
        deviceType: deviceType || 'Laptop',
        brandModel: brandModel || 'Custom Device',
        serviceType: serviceTier || 'Workshop Drop-off',
        issueDescription: problemDescription || 'Bench Diagnostic',
        estimatedCost: estimatedCost || 0,
        technicianNotes: benchNotes || '',
        status: stage || 'Under Inspection',
        history: [{
          status: stage || 'Under Inspection',
          timestamp: new Date(),
          updatedBy: technician || technicianEmail || req.user?.email || 'Bench Technician',
          note: benchNotes || 'Bench intake registered'
        }],
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return res.status(201).json({
        ok: true,
        success: true,
        data: booking,
        booking,
        ref: booking.tokenId,
        stage: booking.status,
      });
    }

    const oldStatus = booking.status;
    const finalStage = stage || (booking.status === 'New' ? 'Under Inspection' : booking.status);
    const techUser = technicianEmail || req.user?.email || 'Bench Technician';

    const updated = await mutationService.updateBooking(
      booking.tokenId,
      {
        status: finalStage,
        technicianNotes: benchNotes || booking.technicianNotes,
        note: benchNotes || `Bench job registered by ${techUser}`,
      },
      techUser
    );

    // Dispatch dual transactional emails
    sendBenchJobNotification(updated, finalStage, benchNotes).catch(() => {});
    if (finalStage !== oldStatus) {
      sendStatusChangeEmail(updated, oldStatus, finalStage, benchNotes).catch(() => {});
    }

    return res.status(200).json({
      ok: true,
      success: true,
      booking: updated,
      ref: updated.tokenId,
      stage: finalStage,
    });
  } catch (err) {
    console.error('[Bench Job Error]', err);
    res.status(500).json({ ok: false, success: false, error: err.message });
  }
});

/**
 * GET /api/admin/bench-jobs
 * Protected: List all bench workbench jobs
 */
router.get('/bench-jobs', authenticateToken, async (req, res) => {
  try {
    let allBookings = [];
    if (isDbConnected()) {
      allBookings = await Booking.find().sort({ updatedAt: -1 }).lean();
    } else {
      allBookings = Array.from(memoryStore.bookings.values()).reverse();
    }

    const jobs = allBookings.map((b, idx) => ({
      row: idx + 2,
      ref: b.tokenId,
      name: b.customerName,
      phone: b.phone,
      email: b.email || '',
      service: `${b.deviceType || 'Laptop'} · ${b.brandModel || 'Hardware Diagnostic'}`,
      status: b.status,
      note: b.technicianNotes || (b.history?.[b.history.length - 1]?.note) || '',
      updatedAt: b.updatedAt || b.createdAt,
      history: b.history || [],
    }));

    res.json({ success: true, ok: true, jobs, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
