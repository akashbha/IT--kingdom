import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { mutationService } from '../services/mutationService.js';
import { sendBenchJobNotification } from '../services/emailService.js';

const router = express.Router();

/**
 * GET /api/admin/benchjobs
 * Protected: List all bench jobs with enriched customer details
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const list = Array.from(memoryStore.benchJobs.values());

    // If bookings exist without a benchJob, populate them automatically
    for (const b of memoryStore.bookings.values()) {
      const bToken = b.tokenId || b.token;
      if (bToken && !memoryStore.benchJobs.has(bToken)) {
        const initialStatus =
          b.status === 'Completed'
            ? 'Ready'
            : b.status === 'Testing'
            ? 'Testing'
            : b.status === 'In Repair'
            ? 'On Bench'
            : 'Pending';
        const job = {
          Token: bToken,
          token: bToken,
          tokenId: bToken,
          dateIn: b.createdAt || new Date().toISOString(),
          technician: b.assignee || 'Technician Desk 1 (Chip-Level)',
          device: b.brandModel || b.deviceType || 'Laptop',
          issue: b.issueDescription || b.symptoms || '',
          status: initialStatus,
          dateOut: b.status === 'Completed' ? (b.updatedAt || new Date().toISOString()) : '',
        };
        memoryStore.benchJobs.set(bToken, job);
        list.push(job);
      }
    }

    const enrichedList = list.map((j, idx) => {
      const token = j.token || j.Token || j.tokenId || `JOB-${idx + 2}`;
      const b = memoryStore.bookings.get(token) || {};
      return {
        row: idx + 2,
        token,
        tokenId: token,
        ref: token,
        Token: token,
        name: j.name || b.customerName || b.Name || b.name || 'Workshop / Doorstep Intake',
        customerName: j.customerName || b.customerName || b.Name || b.name || 'Workshop / Doorstep Intake',
        phone: j.phone || b.phone || b.Phone || '',
        email: j.email || b.email || b.Email || '',
        device: j.device || j.Device || b.brandModel || b.deviceType || 'Laptop',
        service: j.service || b.serviceType || b.serviceIssue || j.device || 'Laptop Repair',
        issue: j.issue || j.Issue || b.issueDescription || b.symptoms || '',
        note: j.issue || j.Issue || b.issueDescription || b.symptoms || '',
        technician: j.technician || j.Technician || 'Technician Desk 1 (Chip-Level)',
        status: j.status || j.Status || 'Pending',
        dateIn: j.dateIn || j.DateIn || b.createdAt || new Date().toISOString(),
        dateOut: j.dateOut || j.DateOut || '',
        updated: j.updatedAt ? new Date(j.updatedAt).toLocaleDateString('en-IN') : (j.dateIn ? new Date(j.dateIn).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN')),
        history: b.history || [],
      };
    });

    enrichedList.sort((a, b) => new Date(b.dateIn || 0) - new Date(a.dateIn || 0));

    res.json({
      ok: true,
      success: true,
      items: enrichedList,
      benchJobs: enrichedList,
      jobs: enrichedList,
      total: enrichedList.length,
    });
  } catch (err) {
    console.error('Fetch bench jobs error:', err);
    res.status(500).json({ ok: false, success: false, error: 'Failed to fetch bench jobs' });
  }
});

/**
 * POST /api/admin/benchjobs
 * Protected: Create or save bench job
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      token,
      tokenId,
      bookingId,
      ref,
      dateIn,
      technician,
      technicianEmail,
      device,
      service,
      issue,
      benchNotes,
      note,
      status,
      stage,
      dateOut,
      notify,
    } = req.body;

    const finalToken = (token || tokenId || bookingId || ref || '').trim();
    if (!finalToken) {
      return res.status(400).json({ ok: false, success: false, error: 'Token is required' });
    }

    const finalStatus = status || stage || 'Pending';
    const finalTech = technician || technicianEmail || 'Technician Desk 1 (Chip-Level)';
    const finalDevice = device || service || 'Laptop';
    const finalIssue = issue || benchNotes || note || '';

    const booking = memoryStore.bookings.get(finalToken) || {};

    const saved = await mutationService.saveBenchJob({
      Token: finalToken,
      token: finalToken,
      tokenId: finalToken,
      ref: finalToken,
      dateIn: dateIn || booking.createdAt || new Date().toISOString(),
      technician: finalTech,
      device: finalDevice,
      issue: finalIssue,
      note: finalIssue,
      status: finalStatus,
      dateOut: dateOut || (finalStatus === 'Ready' || finalStatus === 'Completed' ? new Date().toISOString() : ''),
    });

    // Synchronize booking status
    const bookingStatusMap = {
      'Pending': 'Received',
      'On Bench': 'In Repair',
      'Under Inspection': 'In Repair',
      'Testing': 'Testing',
      'Ready': 'Completed',
      'Completed': 'Completed',
    };
    if (bookingStatusMap[finalStatus]) {
      mutationService
        .updateBooking(finalToken, {
          status: bookingStatusMap[finalStatus],
          technicianNotes: finalIssue,
          assignee: finalTech,
        }, req.user?.email || 'Admin')
        .catch(() => {});
    }

    // Optional email dispatch
    if (notify !== false && booking && (booking.email || booking.phone)) {
      sendBenchJobNotification(booking, finalStatus, finalIssue).catch(() => {});
    }

    res.status(201).json({
      ok: true,
      success: true,
      benchJob: saved,
      job: saved,
      booking: booking._id ? booking : saved,
      ref: finalToken,
    });
  } catch (err) {
    console.error('Create bench job error:', err);
    res.status(500).json({ ok: false, success: false, error: 'Failed to create bench job' });
  }
});

/**
 * GET /api/admin/benchjobs/:token
 * Protected: Get single bench job details
 */
router.get('/:token', authenticateToken, async (req, res) => {
  try {
    const rawToken = req.params.token.trim().toUpperCase();
    let job = memoryStore.benchJobs.get(rawToken);
    if (!job) {
      for (const [k, v] of memoryStore.benchJobs.entries()) {
        if (k.toUpperCase() === rawToken) {
          job = v;
          break;
        }
      }
    }

    if (!job) {
      // Fallback from booking if exists
      const b = memoryStore.bookings.get(rawToken);
      if (b) {
        job = {
          token: b.tokenId || rawToken,
          dateIn: b.createdAt || new Date().toISOString(),
          technician: b.assignee || 'Technician Desk 1 (Chip-Level)',
          device: b.brandModel || b.deviceType || 'Laptop',
          issue: b.issueDescription || b.symptoms || '',
          status: 'Pending',
          dateOut: '',
        };
        memoryStore.benchJobs.set(rawToken, job);
      }
    }

    if (!job) {
      return res.status(404).json({ ok: false, success: false, error: 'Bench job not found' });
    }

    const b = memoryStore.bookings.get(job.token || rawToken) || {};
    const enriched = {
      ...job,
      name: job.name || b.customerName || b.Name || 'Workshop / Doorstep Intake',
      customerName: job.customerName || b.customerName || b.Name || 'Workshop / Doorstep Intake',
      phone: job.phone || b.phone || b.Phone || '',
      email: job.email || b.email || b.Email || '',
      history: b.history || [],
    };

    res.json({ ok: true, success: true, benchJob: enriched, job: enriched });
  } catch (err) {
    console.error('Get bench job error:', err);
    res.status(500).json({ ok: false, success: false, error: 'Failed to get bench job' });
  }
});

/**
 * PATCH /api/admin/benchjobs/:token
 * Protected: Update bench job status and technician
 */
router.patch('/:token', authenticateToken, async (req, res) => {
  try {
    const rawToken = req.params.token.trim();
    const {
      status,
      stage,
      technician,
      technicianEmail,
      dateOut,
      issue,
      benchNotes,
      note,
      device,
      service,
      notify,
    } = req.body;

    const finalStatus = status || stage;
    const finalTech = technician || technicianEmail;
    const finalIssue = issue || benchNotes || note;
    const finalDevice = device || service;

    const updated = await mutationService.updateBenchJob(
      rawToken,
      {
        ...(finalStatus && { status: finalStatus }),
        ...(finalTech && { technician: finalTech }),
        ...(dateOut !== undefined && { dateOut }),
        ...(finalIssue !== undefined && { issue: finalIssue }),
        ...(finalDevice && { device: finalDevice }),
      },
      req.user?.email || 'Admin'
    );

    if (!updated) {
      return res.status(404).json({ ok: false, success: false, error: 'Bench job not found' });
    }

    // Sync booking status if appropriate
    const bookingStatusMap = {
      'Pending': 'Received',
      'On Bench': 'In Repair',
      'Testing': 'Testing',
      'Ready': 'Completed',
      'Completed': 'Completed',
    };
    if (finalStatus && bookingStatusMap[finalStatus]) {
      mutationService
        .updateBooking(
          rawToken,
          {
            status: bookingStatusMap[finalStatus],
            ...(finalIssue && { technicianNotes: finalIssue }),
            ...(finalTech && { assignee: finalTech }),
          },
          req.user?.email || 'Admin'
        )
        .catch(() => {});
    }

    const booking = memoryStore.bookings.get(rawToken);
    if (notify !== false && booking && (booking.email || booking.phone)) {
      sendBenchJobNotification(booking, finalStatus || updated.status, finalIssue || updated.issue).catch(() => {});
    }

    res.json({ ok: true, success: true, benchJob: updated, job: updated });
  } catch (err) {
    console.error('Update bench job error:', err);
    res.status(500).json({ ok: false, success: false, error: 'Failed to update bench job' });
  }
});

export default router;
