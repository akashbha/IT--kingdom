import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/reviews - Get customer reviews
router.get('/', (_req: Request, res: Response) => {
  try {
    const reviews = store.getReviews();
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve reviews' });
  }
});

export default router;
