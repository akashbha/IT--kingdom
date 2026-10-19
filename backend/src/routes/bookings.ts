import { Router, Response } from 'express';
import { store } from '../data/store.js';
import { requireAdminAuth, optionalAdminAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/bookings - Get all bookings (Admin only)
router.get('/', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
  try {
    const bookings = store.getBookings();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve bookings' });
  }
});

// GET /api/bookings/:id - Get single booking by ID / token (Admin or public tracking with optional phone verification)
router.get('/:id', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const booking = store.getBookingById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: `Booking ${req.params.id} not found`, found: false });
    }

    // Authenticated admin receives full booking record
    if (req.adminUser) {
      return res.json(booking);
    }

    // Public token tracker query:
    const queryPhone = req.query.phone ? String(req.query.phone).replace(/\D/g, '').slice(-10) : '';
    const cleanBookingPhone = (booking.customerPhone || '').replace(/\D/g, '').slice(-10);

    if (queryPhone && queryPhone !== cleanBookingPhone) {
      return res.status(403).json({ error: 'Phone number does not match booking record', found: false });
    }

    // Mask sensitive details for public tracker
    const maskedName = booking.customerName.length > 2
      ? booking.customerName[0] + '***' + booking.customerName.slice(-1)
      : booking.customerName;

    res.json({
      found: true,
      id: booking.id,
      customerName: maskedName,
      deviceModel: booking.deviceModel,
      issueType: booking.issueType,
      status: booking.status,
      statusStep: booking.statusStep || 1,
      timeSlot: booking.timeSlot,
      createdAt: booking.createdAt,
      diagnosticNotes: booking.diagnosticNotes || 'Diagnostics and bench inspection in progress.',
      serviceMode: booking.serviceMode,
      assignedTechnician: booking.assignedTechnician || 'Diagnostic Lab Tech',
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve booking', found: false });
  }
});

// POST /api/bookings - Create new repair booking with validation and sanitization
router.post('/', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      deviceCategory,
      deviceModel,
      issueType,
      issueDescription,
      serviceMode,
      hubLocation,
      address,
      pincode,
      timeSlot,
    } = req.body;

    if (!customerName || typeof customerName !== 'string' || !customerName.trim()) {
      return res.status(400).json({ error: 'Customer name is required' });
    }
    if (!customerPhone || typeof customerPhone !== 'string') {
      return res.status(400).json({ error: 'Customer phone number is required' });
    }

    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9' });
    }

    const bookingId = req.body.id && typeof req.body.id === 'string' && req.body.id.startsWith('ITK-')
      ? req.body.id
      : `ITK-BLR-${Math.floor(10000 + Math.random() * 90000)}`;

    const newBooking = {
      id: bookingId,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      customerEmail: customerEmail?.trim() || '',
      deviceCategory: deviceCategory || 'Laptop',
      deviceModel: deviceModel || 'Standard Unit',
      issueType: issueType || 'Hardware Diagnostics',
      issueDescription: issueDescription || 'Diagnostics requested via web portal',
      serviceMode: serviceMode === 'walkin' ? 'walkin' : 'pickup',
      hubLocation: hubLocation || 'Chandra Layout Super Hub (HQ)',
      address: address?.trim() || '',
      pincode: pincode?.trim() || '560040',
      timeSlot: timeSlot || 'Immediate Dispatch',
      status: 'Pending Dispatch',
      statusStep: 1,
      assignedTechnician: req.body.assignedTechnician || '',
      technicianPhone: req.body.technicianPhone || '',
      estimatedCost: req.body.estimatedCost || 'To be estimated post-diagnosis',
      diagnosticNotes: req.body.diagnosticNotes || `Booked online for ${serviceMode === 'walkin' ? 'Walk-in Bench' : 'Doorstep Pickup'}.`,
    };

    const created = store.createBooking(newBooking as any, req.adminUser);
    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create booking', details: err?.message });
  }
});

// PATCH /api/bookings/:id - Update booking status / lab notes (Admin only)
router.patch('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateBooking(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: `Booking ${req.params.id} not found` });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

// DELETE /api/bookings/:id - Delete booking (Admin only)
router.delete('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const success = store.deleteBooking(req.params.id, req.adminUser);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

export default router;
