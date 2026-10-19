import { Router, Response } from 'express';
import { store } from '../data/store.js';
import { requireAdminAuth, optionalAdminAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/products - Get hardware catalog
router.get('/', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const products = store.getProducts();
    if (!req.adminUser) {
      return res.json(products.filter((p) => p.published !== false));
    }
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const product = store.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (!req.adminUser && product.published === false) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve product' });
  }
});

// POST /api/products - Create new product (Admin only)
router.post('/', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const newProduct = req.body;
    if (!newProduct || !newProduct.name || newProduct.price === undefined) {
      return res.status(400).json({ error: 'Product must include name and price' });
    }
    const created = store.createProduct(newProduct, req.adminUser);
    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create product', details: err?.message });
  }
});

// PATCH /api/products/:id - Update product (Admin only)
router.patch('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateProduct(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update product', details: err?.message });
  }
});

// PUT /api/products/:id - Replace product (Admin only)
router.put('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateProduct(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update product', details: err?.message });
  }
});

// DELETE /api/products/:id - Delete product (Admin only)
router.delete('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const success = store.deleteProduct(req.params.id, req.adminUser);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
