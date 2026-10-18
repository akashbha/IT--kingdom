import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/bookings - Get all bookings
router.get('/', (_req: Request, res: Response) => {
  try {
    const bookings = store.getBookings();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve bookings' });
  }
});

// GET /api/bookings/:id - Get single booking by ID / token
router.get('/:id', (req: Request, res: Response) => {
  try {
    const booking = store.getBookingById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: `Booking ${req.params.id} not found` });
    }
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve booking' });
  }
});

// POST /api/bookings - Create new repair booking
router.post('/', (req: Request, res: Response) => {
  try {
    const newBooking = req.body;
    if (!newBooking || !newBooking.id) {
      return res.status(400).json({ error: 'Invalid booking data. Missing id.' });
    }
    const created = store.createBooking(newBooking);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// PATCH /api/bookings/:id - Update booking status / details
router.patch('/:id', (req: Request, res: Response) => {
  try {
    const updated = store.updateBooking(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: `Booking ${req.params.id} not found` });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

// DELETE /api/bookings/:id - Delete booking
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const success = store.deleteBooking(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

export default router;
