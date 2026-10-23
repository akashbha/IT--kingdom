import express from 'express';
import { getSyncStatus, fullSync, pullFromSheet, testSheetSync, ensureTabs } from '../services/sheetService.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/admin/sync/status
 * Protected: Return current synchronization state, per-tab counts, and errors
 */
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const status = getSyncStatus();
    res.json(status);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/admin/sync/push
 * Protected: Push all collections to Google Sheets
 */
router.post('/push', authenticateToken, async (req, res) => {
  try {
    const result = await fullSync();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/admin/sync/pull
 * Protected: Pull sheet data for disaster recovery inspection
 */
router.post('/pull', authenticateToken, async (req, res) => {
  try {
    const result = await pullFromSheet();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/admin/sync/test
 * Protected: Write probe row to Sheet and verify
 */
router.post('/test', authenticateToken, async (req, res) => {
  try {
    const result = await testSheetSync();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
