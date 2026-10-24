import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { mutationService } from '../services/mutationService.js';

const router = express.Router();

/**
 * GET /api/admin/benchjobs
 * Protected: List all bench jobs
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const list = Array.from(memoryStore.benchJobs.values());

    // If empty, auto-populate from bookings
    if (list.length === 0 && memoryStore.bookings.size > 0) {
      for (const b of memoryStore.bookings.values()) {
        const job = {
          token: b.tokenId || b.token,
          tokenId: b.tokenId || b.token,
          Token: b.tokenId || b.token,
          dateIn: b.createdAt || new Date().toISOString(),
          technician: b.assignee || 'Unassigned',
          device: b.brandModel || b.deviceType || 'Laptop',
          issue: b.issueDescription || b.symptoms || '',
          status: b.status === 'Completed' ? 'Ready' : b.status === 'Testing' ? 'Testing' : b.status === 'In Repair' ? 'On Bench' : 'Pending',
          dateOut: b.status === 'Completed' ? (b.updatedAt || new Date().toISOString()) : '',
        };
        memoryStore.benchJobs.set(job.token, job);
        list.push(job);
      }
    }

    list.sort((a, b) => new Date(b.dateIn || 0) - new Date(a.dateIn || 0));

    res.json({
      success: true,
      items: list,
      benchJobs: list,
      total: list.length,
    });
  } catch (err) {
    console.error('Fetch bench jobs error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch bench jobs' });
  }
});

/**
 * POST /api/admin/benchjobs
 * Protected: Create new bench job
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { token, tokenId, dateIn, technician, device, issue, status, dateOut } = req.body;
    const finalToken = token || tokenId;
    if (!finalToken) {
      return res.status(400).json({ success: false, error: 'Token is required' });
    }

    const saved = await mutationService.saveBenchJob({
      Token: finalToken,
      token: finalToken,
      tokenId: finalToken,
      dateIn: dateIn || new Date().toISOString(),
      technician: technician || 'Unassigned',
      device: device || 'Laptop',
      issue: issue || '',
      status: status || 'Pending',
      dateOut: dateOut || '',
    });

    res.status(201).json({ success: true, benchJob: saved, job: saved });
  } catch (err) {
    console.error('Create bench job error:', err);
    res.status(500).json({ success: false, error: 'Failed to create bench job' });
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
          technician: b.assignee || 'Unassigned',
          device: b.brandModel || b.deviceType || 'Laptop',
          issue: b.issueDescription || b.symptoms || '',
          status: 'Pending',
          dateOut: '',
        };
        memoryStore.benchJobs.set(rawToken, job);
      }
    }

    if (!job) {
      return res.status(404).json({ success: false, error: 'Bench job not found' });
    }

    res.json({ success: true, benchJob: job, job });
  } catch (err) {
    console.error('Get bench job error:', err);
    res.status(500).json({ success: false, error: 'Failed to get bench job' });
  }
});

/**
 * PATCH /api/admin/benchjobs/:token
 * Protected: Update bench job status and technician
 */
router.patch('/:token', authenticateToken, async (req, res) => {
  try {
    const rawToken = req.params.token.trim();
    const { status, technician, dateOut, issue, device } = req.body;

    const updated = await mutationService.updateBenchJob(rawToken, {
      status,
      technician,
      dateOut,
      issue,
      device,
    }, req.user?.email || 'Admin');

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Bench job not found' });
    }

    // Sync booking status if appropriate
    const bookingStatusMap = {
      'Pending': 'Received',
      'On Bench': 'In Repair',
      'Testing': 'Testing',
      'Ready': 'Completed',
    };
    if (status && bookingStatusMap[status]) {
      mutationService.updateBooking(rawToken, {
        status: bookingStatusMap[status],
      }, req.user?.email || 'Admin').catch(() => {});
    }

    res.json({ success: true, benchJob: updated, job: updated });
  } catch (err) {
    console.error('Update bench job error:', err);
    res.status(500).json({ success: false, error: 'Failed to update bench job' });
  }
});

export default router;
