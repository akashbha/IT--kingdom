import { Router, Response } from 'express';
import { store } from '../data/store.js';
import { requireAdminAuth, optionalAdminAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/orders - List all orders (Admin only)
router.get('/', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
  try {
    const orders = store.getOrders();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

// GET /api/orders/:id - Get single order (Admin only)
router.get('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const order = store.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve order' });
  }
});

// POST /api/orders - Submit an order (Public cart checkout or Admin manual sales entry)
router.post('/', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      address,
      items,
      subtotal,
      gstAmount,
      totalAmount,
      paymentStatus,
      fulfillmentStatus,
      notes,
    } = req.body;

    if (!customerName || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Missing required order fields: customerName, items' });
    }

    const order = store.createOrder({
      customerName,
      customerPhone: customerPhone || '',
      customerEmail: customerEmail || '',
      address: address || '',
      items,
      subtotal: Number(subtotal) || 0,
      gstAmount: Number(gstAmount) || 0,
      totalAmount: Number(totalAmount) || 0,
      paymentStatus: paymentStatus || 'UNPAID',
      fulfillmentStatus: fulfillmentStatus || 'PENDING_CONFIRMATION',
      notes: notes || '',
    }, req.adminUser);

    res.status(201).json({
      success: true,
      orderId: order.id,
      message: 'Order recorded successfully',
      order,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// PATCH /api/orders/:id - Update order status (Admin only)
router.patch('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateOrder(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// DELETE /api/orders/:id - Delete order (Admin only)
router.delete('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const success = store.deleteOrder(req.params.id, req.adminUser);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

export default router;
