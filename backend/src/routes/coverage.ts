import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/coverage - Get service hub coverage and pincodes
router.get('/', (_req: Request, res: Response) => {
  try {
    const coverage = store.getCoverage();
    res.json(coverage);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve coverage data' });
  }
});

export default router;
