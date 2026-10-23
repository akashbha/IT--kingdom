import express from 'express';
import { settingsService } from '../services/settingsService.js';
import { authenticateToken } from '../middleware/auth.js';
import { noCacheAdmin } from '../middleware/noCacheAdmin.js';

const router = express.Router();

router.use(noCacheAdmin);

/**
 * GET /api/settings
 * Public: Load current site settings with revision & updatedAt
 */
router.get('/', async (req, res) => {
  try {
    const data = await settingsService.getSettings();
    return res.json({
      success: true,
      settings: data.settings,
      revision: data.revision,
      updatedAt: data.updatedAt,
    });
  } catch (err) {
    console.error('[SettingsRoute] Fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * PUT /api/settings/admin (or /api/admin/settings)
 * Protected: Update site settings
 */
const handleUpdate = async (req, res) => {
  try {
    const updates = req.body || {};
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const result = await settingsService.updateSettings(updates, actorEmail);

    return res.json({
      success: true,
      message: 'Settings saved successfully',
      settings: result.settings,
      revision: result.revision,
      updatedAt: result.updatedAt,
    });
  } catch (err) {
    console.error('[SettingsRoute] Update error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

router.put('/admin', authenticateToken, handleUpdate);
router.post('/admin', authenticateToken, handleUpdate);
router.put('/', authenticateToken, handleUpdate);

export default router;
