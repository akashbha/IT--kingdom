import express from 'express';
import { getSyncStatus, pushAllToGoogleSheets, pullFromGoogleSheets } from '../services/googleSyncService.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/admin/sync/status
 * Protected: Return current synchronization state, row counts, and error log
 */
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const status = getSyncStatus();
    res.json({ success: true, ...status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/admin/sync/push
 * Protected: Push all MongoDB collections to Google Sheets
 */
router.post('/push', authenticateToken, async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader ? authHeader.split(' ')[1] : null;
    const result = await pushAllToGoogleSheets(token);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/admin/sync/pull
 * Protected: Pull all sheets data into MongoDB
 */
router.post('/pull', authenticateToken, async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader ? authHeader.split(' ')[1] : null;
    const result = await pullFromGoogleSheets(token);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
