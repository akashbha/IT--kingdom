import express from 'express';
import { Notification } from '../models/Notification.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/notifications
 * Protected: Fetch recent notifications for admin with unread counter
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (isDbConnected()) {
      const items = await Notification.find({
        recipientRole: { $in: ['admin', 'all'] },
      })
        .sort({ createdAt: -1 })
        .limit(50);

      const unreadCount = await Notification.countDocuments({
        recipientRole: { $in: ['admin', 'all'] },
        isRead: false,
      });

      return res.json({
        success: true,
        items,
        unreadCount,
      });
    } else {
      const items = Array.from(memoryStore.notifications.values()).reverse();
      const unreadCount = items.filter((n) => !n.isRead).length;
      return res.json({
        success: true,
        items,
        unreadCount,
      });
    }
  } catch (err) {
    console.error('Fetch notifications error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
});

/**
 * PATCH /api/notifications/:id/read
 * Protected: Mark a single notification as read
 */
router.patch('/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      await Notification.findByIdAndUpdate(id, { $set: { isRead: true } });
    } else {
      const notif = memoryStore.notifications.get(id);
      if (notif) notif.isRead = true;
    }

    return res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    console.error('Mark notification read error:', err);
    res.status(500).json({ success: false, error: 'Failed to update notification' });
  }
});

/**
 * POST /api/notifications/mark-all-read
 * Protected: Mark all notifications as read
 */
router.post('/mark-all-read', authenticateToken, async (req, res) => {
  try {
    if (isDbConnected()) {
      await Notification.updateMany(
        { recipientRole: { $in: ['admin', 'all'] }, isRead: false },
        { $set: { isRead: true } }
      );
    } else {
      for (const notif of memoryStore.notifications.values()) {
        notif.isRead = true;
      }
    }

    return res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    console.error('Mark all notifications read error:', err);
    res.status(500).json({ success: false, error: 'Failed to mark all read' });
  }
});

export default router;
