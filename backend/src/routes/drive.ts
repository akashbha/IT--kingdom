import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/drive/state - Get drive cloud state
router.get('/state', (_req: Request, res: Response) => {
  try {
    const state = store.getDriveState();
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve drive state' });
  }
});

// POST /api/drive/sync - Update drive cloud state and sync
router.post('/sync', (req: Request, res: Response) => {
  try {
    const updated = store.updateDriveState(req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to sync drive state' });
  }
});

export default router;
