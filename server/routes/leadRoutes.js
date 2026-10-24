import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendLeadAlert, sendB2BLeadAlert } from '../services/emailService.js';
import { mutationService } from '../services/mutationService.js';
import { validateBody, LeadSchema, B2BLeadSchema, UpdateStatusSchema } from '../middleware/validate.js';
import { generateTokenId } from './bookingRoutes.js';

export const generateAtomicLeadId = generateTokenId;

const router = express.Router();

const submissionCache = new Map();

/**
 * Handle B2B corporate consultation flow
 */
export async function handleB2BLeadSubmission(data, res) {
  const companyName = (data.companyName || '').trim();
  const contactName = (data.contactName || data.name || '').trim();
  const email = (data.email || '').toLowerCase().trim();
  const phone = String(data.phone || '').replace(/\D/g, '').slice(-10);
  const requirementType = (data.requirementType || data.serviceCategory || 'Bulk Hardware Procurement').trim();
  const projectDetails = (data.projectDetails || data.message || '').trim();

  // Deduplication check (60s)
  const dedupKey = `b2b_${phone}_${companyName}`.toLowerCase();
  const existing = submissionCache.get(dedupKey);
  const now = Date.now();

  if (existing && now - existing.timestamp < 60000) {
    console.info(`[B2B Lead Idempotency] Duplicate B2B submission detected within 60s for ${phone}.`);
    return res.status(200).json({
      success: true,
      message: 'Enquiry received. Our enterprise team will provide an itemized proposal within 4 business hours.',
      leadId: existing.leadId,
      tokenId: existing.leadId,
      lead: existing.lead,
    });
  }

  const leadId = `LEAD-B2B-${Date.now().toString().slice(-4)}`;
  const formattedMessage = `Company: ${companyName}\nRequirement: ${requirementType}\nDetails: ${projectDetails}`;

  const leadData = {
    _id: `lead-b2b-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
    tokenId: leadId,
    name: contactName,
    company: companyName,
    phone,
    email,
    serviceCategory: requirementType,
    message: formattedMessage,
    source: 'corporate_b2b',
    status: 'New',
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // 1. Save to in-memory store and write through to Google Sheets Leads tab
  const savedLead = await mutationService.saveLead(leadData);

  submissionCache.set(dedupKey, { timestamp: now, leadId, lead: savedLead });
  setTimeout(() => submissionCache.delete(dedupKey), 65000).unref();

  // 2. Save admin notification
  await mutationService.saveNotification({
    recipientRole: 'admin',
    title: `New B2B Lead: ${companyName} (${leadId})`,
    message: `${requirementType} request from ${contactName} (${phone}).`,
    type: 'lead',
    link: `/admin?tab=leads&id=${savedLead._id}`,
  }).catch(() => {});

  // 3. Dual Nodemailer dispatch: Customer confirmation + Admin alert
  sendB2BLeadAlert({
    lead: savedLead,
    companyName,
    contactName,
    email,
    phone,
    requirementType,
    projectDetails,
  }).catch((err) =>
    console.warn('⚠️ [B2B Lead] Dual email dispatch warning:', err.message)
  );

  return res.status(201).json({
    success: true,
    message: 'Enquiry received. Our enterprise team will provide an itemized proposal within 4 business hours.',
    leadId,
    tokenId: leadId,
    lead: savedLead,
  });
}

/**
 * POST /api/leads/b2b
 */
router.post('/b2b', async (req, res) => {
  try {
    const validated = B2BLeadSchema.parse(req.body);
    return await handleB2BLeadSubmission(validated, res);
  } catch (err) {
    if (err?.errors) {
      return res.status(400).json({ success: false, errors: err.errors });
    }
    console.error('B2B Lead Error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

/**
 * POST /api/leads
 * Public: General contact, Corporate B2B inquiry, or Service Area request
 */
router.post('/', validateBody(LeadSchema), async (req, res) => {
  try {
    const body = req.validatedBody;
    const isB2B =
      body.source === 'B2B' ||
      body.source === 'corporate_b2b' ||
      body.source === 'corporate' ||
      body.source === 'corporate_page' ||
      Boolean((body.companyName || body.company) && (body.requirementType || body.projectDetails));

    if (isB2B) {
      return await handleB2BLeadSubmission({
        ...body,
        companyName: body.companyName || body.company,
        contactName: body.contactName || body.name,
        projectDetails: body.projectDetails || body.message,
      }, res);
    }

    const { name, phone, email, serviceCategory, message, source, productId, items, companyName, company } = body;
    const resolvedName = name || body.contactName || '';
    const resolvedMessage = message || (productId ? `Shop Enquiry for Product ID: ${productId}` : (items ? `Shop Enquiry for ${items.length} item(s)` : 'Hardware Quote Request'));
    const resolvedCategory = serviceCategory || (productId ? `Hardware Enquiry (${productId})` : (source === 'shop_enquiry' ? 'Shop Enquiry' : 'General Inquiry'));

    // 60-second idempotency check
    const dedupKey = `${phone.trim()}_${(resolvedCategory || '').trim()}`.toLowerCase();
    const existing = submissionCache.get(dedupKey);
    const now = Date.now();

    if (existing && now - existing.timestamp < 60000) {
      console.info(`[Lead Idempotency] Duplicate submission detected within 60s for ${phone}.`);
      return res.status(200).json({
        success: true,
        message: 'Inquiry already received.',
        tokenId: existing.tokenId,
        leadId: existing.tokenId,
        lead: existing.lead,
      });
    }

    const tokenId = generateTokenId();
    const leadData = {
      _id: `lead-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      tokenId,
      name: resolvedName,
      company: companyName || company || '',
      phone,
      email: (email || '').toLowerCase().trim(),
      serviceCategory: resolvedCategory,
      message: resolvedMessage,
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
 * GET /api/leads/admin or /api/admin/leads
 * Protected: Admin list leads with status, source, and search filters
 */
router.get(['/admin', '/admin/leads'], authenticateToken, async (req, res) => {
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
 * PATCH /api/leads/admin/:id or /api/admin/leads/:id
 * Protected: Update lead status & notes
 */
router.patch(['/admin/:id', '/:id'], authenticateToken, async (req, res) => {
  try {
    const { status, notes, assignee } = req.body;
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
    const headers = ['tokenId', 'name', 'phone', 'email', 'company', 'serviceCategory', 'source', 'status', 'message', 'createdAt'];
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
