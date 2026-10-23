import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { mutationService } from '../services/mutationService.js';

const router = express.Router();

/**
 * GET /api/notifications/admin
 * Protected: List notifications with pagination
 */
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    const { unreadOnly, page = 1, limit = 50 } = req.query;
    let list = Array.from(memoryStore.notifications.values());

    if (unreadOnly === 'true') {
      list = list.filter((n) => !n.isRead);
    }

    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const total = list.length;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const items = list.slice(startIndex, startIndex + limitNum);

    res.json({
      success: true,
      items,
      total,
      unreadCount: list.filter((n) => !n.isRead).length,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    console.error('Fetch notifications error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
});

/**
 * PATCH /api/notifications/admin/:id/read
 * Protected: Mark single notification as read
 */
router.patch('/admin/:id/read', authenticateToken, async (req, res) => {
  try {
    const updated = await mutationService.markNotificationRead(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }
    res.json({ success: true, notification: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to mark notification as read' });
  }
});

/**
 * POST /api/notifications/admin/mark-all-read
 * Protected: Mark all notifications as read
 */
router.post('/admin/mark-all-read', authenticateToken, async (req, res) => {
  try {
    for (const [id, notif] of memoryStore.notifications.entries()) {
      if (!notif.isRead) {
        await mutationService.markNotificationRead(id);
      }
    }
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to mark all notifications as read' });
  }
});

export default router;
