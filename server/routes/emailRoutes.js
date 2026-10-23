import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { sendTestEmailPackage, getEmailDebugInfo } from '../services/emailService.js';

const router = express.Router();

/**
 * POST /api/admin/email/test
 * Protected: Sends test sample of all transactional email templates
 */
router.post('/test', authenticateToken, async (req, res) => {
  try {
    const { recipient, recipientEmail, type, data } = req.body;
    const target = recipientEmail || recipient;
    const result = await sendTestEmailPackage(target);
    res.json({
      success: true,
      data: {
        recipientEmail: target,
        type: type || 'test',
        ...result,
      },
      ...result,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/admin/email/debug
 * Protected: Returns debug status of active email transport
 */
router.get('/debug', authenticateToken, (req, res) => {
  const info = getEmailDebugInfo();
  res.json({ success: true, data: info, ...info });
});

export default router;
