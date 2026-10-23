import express from 'express';
import { catalogService } from '../services/catalogService.js';
import { authenticateToken } from '../middleware/auth.js';
import { noCacheAdmin } from '../middleware/noCacheAdmin.js';

const router = express.Router();

router.use(noCacheAdmin);

/**
 * GET /api/admin/catalog/all
 * Protected: Returns all products, services, and posts (including drafts)
 */
router.get('/all', authenticateToken, (req, res) => {
  res.json({
    success: true,
    ok: true,
    products: catalogService.getAllProducts(),
    services: catalogService.getAllServices(),
    posts: catalogService.getAllPosts(),
    revision: catalogService.revision,
    updatedAt: catalogService.updatedAt,
  });
});

router.get('/products', authenticateToken, (req, res) => {
  res.json({ success: true, ok: true, products: catalogService.getAllProducts() });
});

router.get('/services', authenticateToken, (req, res) => {
  res.json({ success: true, ok: true, services: catalogService.getAllServices() });
});

router.get('/posts', authenticateToken, (req, res) => {
  res.json({ success: true, ok: true, posts: catalogService.getAllPosts() });
});

const handleSaveProduct = (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const result = catalogService.saveProduct(req.body, actorEmail);
    res.json({
      success: true,
      ok: true,
      product: result.product,
      revision: result.revision,
      updatedAt: result.updatedAt,
      message: 'Product saved successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, ok: false, error: err.message });
  }
};

const handleSaveService = (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const result = catalogService.saveService(req.body, actorEmail);
    res.json({
      success: true,
      ok: true,
      service: result.service,
      revision: result.revision,
      updatedAt: result.updatedAt,
      message: 'Service saved successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, ok: false, error: err.message });
  }
};

const handleSavePost = (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const result = catalogService.savePost(req.body, actorEmail);
    res.json({
      success: true,
      ok: true,
      post: result.post,
      revision: result.revision,
      updatedAt: result.updatedAt,
      message: 'Blog post saved successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, ok: false, error: err.message });
  }
};

router.post('/product', authenticateToken, handleSaveProduct);
router.post('/products', authenticateToken, handleSaveProduct);
router.post('/service', authenticateToken, handleSaveService);
router.post('/services', authenticateToken, handleSaveService);
router.post('/post', authenticateToken, handleSavePost);
router.post('/posts', authenticateToken, handleSavePost);

/**
 * DELETE /api/admin/catalog/product/:code
 */
router.delete('/product/:code', authenticateToken, (req, res) => {
  const code = req.params.code;
  const idx = catalogService.products.findIndex((p) => p.code === code || p.name === code);
  if (idx >= 0) {
    catalogService.products.splice(idx, 1);
    catalogService.revision += 1;
    catalogService.updatedAt = new Date();
    catalogService.saveToDisk();
    return res.json({ success: true, ok: true, message: 'Product removed' });
  }
  res.status(404).json({ success: false, ok: false, error: 'Product not found' });
});

/**
 * DELETE /api/admin/catalog/service/:slug
 */
router.delete('/service/:slug', authenticateToken, (req, res) => {
  const slug = req.params.slug;
  const idx = catalogService.services.findIndex((s) => s.slug === slug || s.name === slug);
  if (idx >= 0) {
    catalogService.services.splice(idx, 1);
    catalogService.revision += 1;
    catalogService.updatedAt = new Date();
    catalogService.saveToDisk();
    return res.json({ success: true, ok: true, message: 'Service removed' });
  }
  res.status(404).json({ success: false, ok: false, error: 'Service not found' });
});

/**
 * DELETE /api/admin/catalog/post/:slug
 */
router.delete('/post/:slug', authenticateToken, (req, res) => {
  const slug = req.params.slug;
  const idx = catalogService.posts.findIndex((p) => p.slug === slug || p.title === slug);
  if (idx >= 0) {
    catalogService.posts.splice(idx, 1);
    catalogService.revision += 1;
    catalogService.updatedAt = new Date();
    catalogService.saveToDisk();
    return res.json({ success: true, ok: true, message: 'Post removed' });
  }
  res.status(404).json({ success: false, ok: false, error: 'Post not found' });
});

export default router;
