import express from 'express';
import { Lead } from '../models/Lead.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken, rateLimiter } from '../middleware/auth.js';
import { sendLeadAlert } from '../services/emailService.js';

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

    let savedLead = null;

    if (isDbConnected()) {
      savedLead = await Lead.create(leadData);
      await Notification.create({
        recipientRole: 'admin',
        title: `New Lead: ${finalName}`,
        message: `${leadData.serviceCategory} enquiry from ${leadData.source}.`,
        type: 'lead',
        link: `/admin?tab=leads&id=${savedLead._id}`,
      }).catch(() => {});
    } else {
      savedLead = { ...leadData, _id: `mem-lead-${Date.now()}` };
      memoryStore.leads.set(savedLead._id, savedLead);
      memoryStore.notifications.set(`notif-${Date.now()}`, {
        _id: `notif-${Date.now()}`,
        recipientRole: 'admin',
        title: `New Lead: ${finalName}`,
        message: `${leadData.serviceCategory} enquiry.`,
        type: 'lead',
        isRead: false,
        createdAt: new Date(),
      });
    }

    sendLeadAlert(savedLead).catch((err) =>
      console.warn('⚠️ [Lead] Email alert error:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Enquiry received. Our engineering desk will contact you promptly.',
      lead: savedLead,
    });
  } catch (err) {
    console.error('Create lead error:', err);
    res.status(500).json({ success: false, error: 'Failed to process enquiry' });
  }
});

/**
 * GET /api/admin/leads
 * Protected: Admin view for inquiries and leads
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { status, source, search, page = 1, limit = 25 } = req.query;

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
      return res.json({ success: true, items: all.reverse(), total: all.length, page: 1, totalPages: 1 });
    }
  } catch (err) {
    console.error('Admin leads list error:', err);
    res.status(500).json({ success: false, error: 'Failed to load leads' });
  }
});

/**
 * PATCH /api/admin/leads/:id
 * Protected: Update lead status and internal notes
 */
router.patch('/admin/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (isDbConnected()) {
      const lead = await Lead.findById(id);
      if (!lead) return res.status(404).json({ success: false, error: 'Lead not found' });

      if (status) lead.status = status;
      if (notes !== undefined) lead.notes = notes;

      await lead.save();

      await AuditLog.create({
        actorEmail: req.user.email,
        action: 'UPDATE_LEAD',
        entityType: 'Lead',
        entityId: String(lead._id),
        details: { status, notes },
      }).catch(() => {});

      return res.json({ success: true, lead });
    } else {
      const lead = memoryStore.leads.get(id);
      if (!lead) return res.status(404).json({ success: false, error: 'Lead not found' });

      if (status) lead.status = status;
      if (notes !== undefined) lead.notes = notes;

      return res.json({ success: true, lead });
    }
  } catch (err) {
    console.error('Update lead error:', err);
    res.status(500).json({ success: false, error: 'Failed to update lead' });
  }
});

export default router;
