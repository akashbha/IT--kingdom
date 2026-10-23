import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendLeadAlert } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';
import { validateBody, LeadSchema, UpdateStatusSchema } from '../middleware/validate.js';
import { generateTokenId } from './bookingRoutes.js';

export const generateAtomicLeadId = generateTokenId;

const router = express.Router();

const submissionCache = new Map();

/**
 * POST /api/leads
 * Public: General contact, Corporate B2B inquiry, or Service Area request
 */
router.post('/', validateBody(LeadSchema), async (req, res) => {
  try {
    const { name, phone, email, serviceCategory, message, source } = req.validatedBody;

    // 60-second idempotency check
    const dedupKey = `${phone.trim()}_${(serviceCategory || '').trim()}`.toLowerCase();
    const existing = submissionCache.get(dedupKey);
    const now = Date.now();

    if (existing && now - existing.timestamp < 60000) {
      console.info(`[Lead Idempotency] Duplicate submission detected within 60s for ${phone}.`);
      return res.status(200).json({
        success: true,
        message: 'Inquiry already received.',
        tokenId: existing.tokenId,
        lead: existing.lead,
      });
    }

    const tokenId = generateTokenId();
    const leadData = {
      _id: `lead-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      tokenId,
      name,
      phone,
      email: (email || '').toLowerCase().trim(),
      serviceCategory: serviceCategory || 'General Inquiry',
      message,
      source: source || 'website',
      status: 'New',
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save first
    const savedLead = await mutationService.saveLead(leadData);

    submissionCache.set(dedupKey, { timestamp: now, tokenId, lead: savedLead });
    setTimeout(() => submissionCache.delete(dedupKey), 65000).unref();

    // Notification
    await mutationService.saveNotification({
      recipientRole: 'admin',
      title: `New Lead: ${name} (${tokenId})`,
      message: `${leadData.serviceCategory} enquiry from ${leadData.source}.`,
      type: 'lead',
      link: `/admin?tab=leads&id=${savedLead._id}`,
    }).catch(() => {});

    // Send emails second
    sendLeadAlert(savedLead).catch((err) =>
      console.warn('⚠️ [Lead] Email dispatch warning:', err.message)
    );

    return res.status(201).json({
      success: true,
      message: 'Inquiry received. A representative will reach out to you shortly.',
      tokenId,
      leadId: tokenId,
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
    let list = Array.from(memoryStore.leads.values());

    if (status && status !== 'All') {
      list = list.filter((l) => l.status === status);
    }

    if (source && source !== 'All') {
      list = list.filter((l) => l.source === source);
    }

    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter((l) =>
        (l.tokenId || '').toLowerCase().includes(q) ||
        (l.name || '').toLowerCase().includes(q) ||
        (l.phone || '').includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (l.serviceCategory || '').toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const total = list.length;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const items = list.slice(startIndex, startIndex + limitNum);

    return res.json({
      success: true,
      items,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    console.error('Admin leads fetch error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch leads' });
  }
});

/**
 * PATCH /api/leads/admin/:id
 * Protected: Update lead status & notes
 */
router.patch('/admin/:id', authenticateToken, validateBody(UpdateStatusSchema), async (req, res) => {
  try {
    const { status, notes, assignee } = req.validatedBody;
    const lead = await mutationService.updateLead(req.params.id, { status, notes, assignee });

    if (!lead) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }

    res.json({ success: true, lead });
  } catch (err) {
    console.error('Update lead error:', err);
    res.status(500).json({ success: false, error: 'Failed to update lead' });
  }
});

/**
 * GET /api/leads/admin/export
 * Protected: Export leads to CSV
 */
router.get('/admin/export', authenticateToken, (req, res) => {
  try {
    const list = Array.from(memoryStore.leads.values());
    const headers = ['tokenId', 'name', 'phone', 'email', 'serviceCategory', 'source', 'status', 'createdAt'];
    const rows = [headers.join(',')];

    for (const l of list) {
      const line = headers.map((h) => `"${String(l[h] || '').replace(/"/g, '""')}"`).join(',');
      rows.push(line);
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="it-kingdom-leads.csv"');
    res.send(rows.join('\n'));
  } catch (err) {
    res.status(500).json({ success: false, error: 'CSV export failed' });
  }
});

export default router;
