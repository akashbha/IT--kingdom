import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/orders - List all orders
router.get('/', (_req: Request, res: Response) => {
  try {
    const orders = store.getOrders();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

// POST /api/orders - Submit an order / quote request
router.post('/', (req: Request, res: Response) => {
  try {
    const { customerName, customerPhone, address, items, subtotal, gstAmount, totalAmount } = req.body;
    if (!customerName || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Missing required order fields' });
    }
    const order = store.createOrder({
      customerName,
      customerPhone: customerPhone || '',
      address: address || '',
      items,
      subtotal: Number(subtotal) || 0,
      gstAmount: Number(gstAmount) || 0,
      totalAmount: Number(totalAmount) || 0,
    });
    res.status(201).json({
      success: true,
      orderId: order.id,
      message: 'Order created successfully',
      order,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

export default router;
