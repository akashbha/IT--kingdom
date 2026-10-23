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
    const { recipient } = req.body;
    const result = await sendTestEmailPackage(recipient);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/admin/email/debug
 * Protected: Returns debug status of active email transport
 */
router.get('/debug', authenticateToken, (req, res) => {
  res.json({ success: true, ...getEmailDebugInfo() });
});

export default router;
