import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/contact - List contact inquiries
router.get('/', (_req: Request, res: Response) => {
  try {
    const inquiries = store.getContactInquiries();
    res.json(inquiries);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve inquiries' });
  }
});

// POST /api/contact - Submit contact inquiry
router.post('/', (req: Request, res: Response) => {
  try {
    const { name, phone, inquiryType, message } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required' });
    }
    const created = store.createContactInquiry({
      name,
      phone,
      inquiryType: inquiryType || 'General Inquiry',
      message: message || '',
    });
    res.status(201).json({
      success: true,
      message: 'Inquiry received successfully. Our team will contact you shortly.',
      inquiry: created,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process inquiry' });
  }
});

export default router;
