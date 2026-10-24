import express from 'express';
import { memoryStore } from '../db.js';

const router = express.Router();

router.get('/', (req, res) => {
  const orders = Array.from(memoryStore.orders.values());
  res.json({ success: true, orders });
});

router.get('/:id', (req, res) => {
  const order = memoryStore.orders.get(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }
  res.json({ success: true, order });
});

export default router;
