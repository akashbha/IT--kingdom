import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/products - Get all hardware products
router.get('/', (_req: Request, res: Response) => {
  try {
    const products = store.getProducts();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', (req: Request, res: Response) => {
  try {
    const product = store.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve product' });
  }
});

// POST /api/products - Create new product
router.post('/', (req: Request, res: Response) => {
  try {
    const newProduct = req.body;
    if (!newProduct || !newProduct.name || !newProduct.price) {
      return res.status(400).json({ error: 'Product must include name and price' });
    }
    if (!newProduct.id) {
      newProduct.id = `prod-${Date.now()}`;
    }
    const created = store.createProduct(newProduct);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const success = store.deleteProduct(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
