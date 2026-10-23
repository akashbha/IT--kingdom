import express from 'express';
import { Lead } from '../models/Lead.js';
import { Notification } from '../models/Notification.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken, rateLimiter } from '../middleware/auth.js';
import { sendLeadAlert } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';

const router = express.Router();

/**
 * POST /api/leads
 * Public: General contact, Corporate B2B inquiry, or Service Area request
 */
router.post('/', rateLimiter({ maxRequests: 10 }), async (req, res) => {
  try {
    const { name, phone, email, serviceCategory, message, source = 'contact_page' } = req.body;

    const finalName = (name || '').trim();
    const finalPhone = (phone || '').trim();
    const finalMessage = (message || '').trim();

    if (!finalName || !finalPhone || !finalMessage) {
      return res.status(400).json({
        success: false,
        error: 'Name, phone number, and message are required.',
      });
    }

    const leadData = {
      name: finalName,
      phone: finalPhone,
      email: (email || '').trim().toLowerCase(),
      serviceCategory: (serviceCategory || 'General Inquiry').trim(),
      message: finalMessage,
      source,
      status: 'New',
      notes: '',
      createdAt: new Date(),
    };

    const savedLead = await mutationService.saveLead(leadData);

    if (isDbConnected()) {
      await Notification.create({
        recipientRole: 'admin',
        title: `New Lead: ${finalName}`,
        message: `${leadData.serviceCategory} enquiry from ${leadData.source}.`,
        type: 'lead',
        link: `/admin?tab=leads&id=${savedLead._id}`,
      }).catch(() => {});
    }

    // Dual email dispatch (Owner copy + optional customer acknowledgement)
    sendLeadAlert(savedLead).catch((err) =>
      console.warn('⚠️ [Lead] Email dispatch warning:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Inquiry received. A representative will reach out to you shortly.',
      lead: savedLead,
    });
  } catch (err) {
    console.error('Create lead error:', err);
    res.status(500).json({ success: false, error: 'Failed to process inquiry' });
  }
});

/**
 * GET /api/leads/admin
 * Protected: Admin list leads with status, source, and search filters
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, source, search, page = 1, limit = 100 } = req.query;

    if (isDbConnected()) {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (source && source !== 'All') query.source = source;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { serviceCategory: { $regex: search, $options: 'i' } },
        ];
      }

      const total = await Lead.countDocuments(query);
      const items = await Lead.find(query)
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
      let all = Array.from(memoryStore.leads.values());
      if (status && status !== 'All') all = all.filter((l) => l.status === status);
      if (source && source !== 'All') all = all.filter((l) => l.source === source);
      if (search) {
        const s = search.toLowerCase();
        all = all.filter(
          (l) =>
            l.name?.toLowerCase().includes(s) ||
            l.phone?.includes(s) ||
            l.serviceCategory?.toLowerCase().includes(s)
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
    console.error('Admin leads list error:', err);
    res.status(500).json({ success: false, error: 'Failed to load customer leads' });
  }
});

/**
 * PATCH /api/leads/admin/:id
 * Protected: Update status or administrative notes
 * Accepts :id as either _id or phone
 */
router.patch('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const cleanId = String(id).trim();

    let lead = null;
    if (isDbConnected()) {
      if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
        lead = await Lead.findById(cleanId);
      }
      if (!lead) {
        lead = await Lead.findOne({ phone: cleanId });
      }
    } else {
      for (const [k, v] of memoryStore.leads.entries()) {
        if (String(k) === cleanId || String(v._id) === cleanId || v.phone === cleanId) {
          lead = v;
          break;
        }
      }
    }

    if (!lead) return res.status(404).json({ success: false, error: 'Lead not found' });

    if (status) lead.status = status;
    if (notes !== undefined) lead.notes = notes;

    await mutationService.saveLead(lead.toObject ? lead.toObject() : lead);

    return res.json({ success: true, lead });
  } catch (err) {
    console.error('Update lead error:', err);
    res.status(500).json({ success: false, error: 'Failed to update lead status' });
  }
});

export default router;
