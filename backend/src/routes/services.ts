import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';
import { requireAdminAuth, optionalAdminAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/services - Get service catalog (public or admin)
router.get('/', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const services = store.getServices();
    // If not authenticated admin, only show published services
    if (!req.adminUser) {
      return res.json(services.filter((s) => s.published !== false));
    }
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve services catalog' });
  }
});

// GET /api/services/:id - Get single service
router.get('/:id', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const service = store.getServiceById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: `Service ${req.params.id} not found` });
    }
    if (!req.adminUser && service.published === false) {
      return res.status(404).json({ error: `Service ${req.params.id} not available` });
    }
    res.json(service);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve service' });
  }
});

// POST /api/services - Create new service (Admin only)
router.post('/', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const newService = req.body;
    if (!newService || !newService.title || !newService.category) {
      return res.status(400).json({ error: 'Service title and category are required' });
    }
    const created = store.createService(newService, req.adminUser);
    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create service', details: err?.message });
  }
});

// PATCH /api/services/:id - Update service (Admin only)
router.patch('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateService(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: `Service ${req.params.id} not found` });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update service', details: err?.message });
  }
});

// PUT /api/services/:id - Replace service (Admin only)
router.put('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateService(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: `Service ${req.params.id} not found` });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update service', details: err?.message });
  }
});

// DELETE /api/services/:id - Delete service (Admin only)
router.delete('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const success = store.deleteService(req.params.id, req.adminUser);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

export default router;
