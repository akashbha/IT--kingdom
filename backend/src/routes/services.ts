import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/services - Get service catalog
router.get('/', (_req: Request, res: Response) => {
  try {
    const services = store.getServices();
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve services catalog' });
  }
});

export default router;
