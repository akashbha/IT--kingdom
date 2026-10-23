import express from 'express';
import { Booking } from '../models/Booking.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken, rateLimiter } from '../middleware/auth.js';
import { sendBookingConfirmation, sendStatusChangeEmail } from '../services/emailService.js';

const router = express.Router();

function generateTokenId() {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `ITK-${yearMonth}-${randomSuffix}`;
}

/**
 * POST /api/bookings
 * Public: Customer books diagnostic or hardware repair visit
 */
router.post('/', rateLimiter({ maxRequests: 10 }), async (req, res) => {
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
    };

    let savedBooking = null;

    if (isDbConnected()) {
      savedBooking = await Booking.create(bookingData);
      // Create persistent notification for admins
      await Notification.create({
        recipientRole: 'admin',
        title: `New Repair Booking: ${tokenId}`,
        message: `${finalName} booked ${bookingData.deviceType} service (${bookingData.serviceType}).`,
        type: 'booking',
        link: `/admin?tab=bookings&token=${tokenId}`,
      }).catch(() => {});
    } else {
      savedBooking = { ...bookingData, _id: `mem-book-${Date.now()}` };
      memoryStore.bookings.set(tokenId, savedBooking);
      memoryStore.notifications.set(`notif-${Date.now()}`, {
        _id: `notif-${Date.now()}`,
        recipientRole: 'admin',
        title: `New Repair Booking: ${tokenId}`,
        message: `${finalName} booked ${bookingData.deviceType} service.`,
        type: 'booking',
        isRead: false,
        createdAt: new Date(),
      });
    }

    // Trigger transactional email workflows asynchronously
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
 * GET /api/bookings/track/:tokenId
 * Public: Real-time service tracking by token ID
 */
router.get('/track/:tokenId', async (req, res) => {
  try {
    const rawToken = req.params.tokenId || '';
    const cleanToken = rawToken.trim().toUpperCase();

    let booking = null;
    if (isDbConnected()) {
      booking = await Booking.findOne({ tokenId: cleanToken });
    } else {
      booking = memoryStore.bookings.get(cleanToken);
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: `Token "${cleanToken}" not found. Please verify the 6-digit identifier on your estimate.`,
      });
    }

    // Return sanitized status details for customer
    return res.json({
      success: true,
      data: {
        tokenId: booking.tokenId,
        customerName: booking.customerName,
        deviceType: booking.deviceType,
        brandModel: booking.brandModel,
        serviceType: booking.serviceType,
        status: booking.status,
        estimatedCost: booking.estimatedCost,
        history: booking.history || [],
        createdAt: booking.createdAt,
      },
    });
  } catch (err) {
    console.error('Track token error:', err);
    res.status(500).json({ success: false, error: 'Failed to query token status' });
  }
});

/**
 * GET /api/admin/bookings
 * Protected: Admin list view with search, filter, pagination
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, search, page = 1, limit = 25 } = req.query;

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
 * PATCH /api/admin/bookings/:id
 * Protected: Update status, bench notes, pricing, history
 */
router.patch('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, estimatedCost, finalCost, technicianNotes, note } = req.body;

    let booking = null;
    let oldStatus = '';

    if (isDbConnected()) {
      booking = await Booking.findById(id);
      if (!booking) {
        // Try finding by tokenId
        booking = await Booking.findOne({ tokenId: id });
      }

      if (!booking) {
        return res.status(404).json({ success: false, error: 'Booking not found' });
      }

      oldStatus = booking.status;
      if (status && status !== oldStatus) {
        booking.status = status;
        booking.history.push({
          status,
          timestamp: new Date(),
          updatedBy: req.user.email || 'Admin',
          note: note || technicianNotes || `Status changed from ${oldStatus} to ${status}`,
        });

        // Send customer email on major status transitions
        if (booking.email) {
          sendStatusChangeEmail(booking, oldStatus, status, note || technicianNotes).catch(
            () => {}
          );
        }
      }

      if (estimatedCost !== undefined) booking.estimatedCost = Number(estimatedCost);
      if (finalCost !== undefined) booking.finalCost = Number(finalCost);
      if (technicianNotes !== undefined) booking.technicianNotes = technicianNotes;

      await booking.save();

      // Log action in audit trail
      await AuditLog.create({
        actorEmail: req.user.email,
        action: 'UPDATE_BOOKING_STATUS',
        entityType: 'Booking',
        entityId: String(booking._id),
        details: { oldStatus, newStatus: status, estimatedCost, finalCost },
      }).catch(() => {});

      return res.json({ success: true, booking });
    } else {
      // Memory store fallback
      booking = memoryStore.bookings.get(id);
      if (!booking) {
        for (const item of memoryStore.bookings.values()) {
          if (item._id === id || item.tokenId === id) {
            booking = item;
            break;
          }
        }
      }
      if (!booking) return res.status(404).json({ success: false, error: 'Booking not found' });

      oldStatus = booking.status;
      if (status) booking.status = status;
      if (estimatedCost !== undefined) booking.estimatedCost = Number(estimatedCost);
      if (finalCost !== undefined) booking.finalCost = Number(finalCost);
      if (technicianNotes !== undefined) booking.technicianNotes = technicianNotes;

      return res.json({ success: true, booking });
    }
  } catch (err) {
    console.error('Update booking error:', err);
    res.status(500).json({ success: false, error: 'Failed to update booking status' });
  }
});

export default router;
