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
 * POST /api/admin/catalog/services/reorder
 * Reorder services in bulk
 */
router.post('/services/reorder', authenticateToken, (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const items = req.body.services || req.body.items || req.body;
    const services = catalogService.reorderServices(items, actorEmail);
    res.json({ success: true, ok: true, services, message: 'Services reordered successfully' });
  } catch (err) {
    res.status(500).json({ success: false, ok: false, error: err.message });
  }
});

/**
 * PATCH /api/admin/catalog/service/:id/status
 * Toggle service publication status ('Published', 'Draft', 'Archived')
 */
router.patch('/service/:id/status', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const existing = catalogService.getServiceBySlugOrId(id);
    if (!existing) {
      return res.status(404).json({ success: false, ok: false, error: 'Service not found' });
    }
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const updated = catalogService.saveService(
      {
        ...existing,
        status: status || (existing.status === 'Published' ? 'Draft' : 'Published'),
        active: (status || (existing.status === 'Published' ? 'Draft' : 'Published')) === 'Published',
        isPublished: (status || (existing.status === 'Published' ? 'Draft' : 'Published')) === 'Published',
      },
      actorEmail
    );
    res.json({ success: true, ok: true, service: updated.service });
  } catch (err) {
    res.status(500).json({ success: false, ok: false, error: err.message });
  }
});

/**
 * PATCH /api/admin/catalog/service/:id/featured
 * Toggle homepage visibility
 */
router.patch('/service/:id/featured', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { featured, featuredOnHome } = req.body;
    const existing = catalogService.getServiceBySlugOrId(id);
    if (!existing) {
      return res.status(404).json({ success: false, ok: false, error: 'Service not found' });
    }
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const isFeatured = featured !== undefined ? Boolean(featured) : (featuredOnHome !== undefined ? Boolean(featuredOnHome) : !existing.featuredOnHome);
    const updated = catalogService.saveService(
      {
        ...existing,
        featuredOnHome: isFeatured,
      },
      actorEmail
    );
    res.json({ success: true, ok: true, service: updated.service });
  } catch (err) {
    res.status(500).json({ success: false, ok: false, error: err.message });
  }
});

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
 * Supports ?archive=true for soft-deletion / archiving
 */
router.delete('/service/:slug', authenticateToken, (req, res) => {
  const slug = req.params.slug;
  const isArchive = req.query.archive === 'true' || req.body?.archive === true;
  const actorEmail = req.user?.email || 'admin@itkingdom.in';

  const result = catalogService.deleteService(slug, { archive: isArchive, actorEmail });
  if (result) {
    return res.json({
      success: true,
      ok: true,
      action: result.action,
      service: result.service,
      message: result.action === 'archived' ? 'Service archived successfully' : 'Service permanently removed',
    });
  }

  res.status(404).json({ success: false, ok: false, error: 'Service not found' });
});

/**
 * DELETE /api/admin/catalog/post/:slug
 */
const handleDeletePost = async (req, res) => {
  try {
    const slugOrId =
      req.params.slug ||
      req.params.id ||
      req.body?.slug ||
      req.body?.id ||
      req.body?.expect ||
      req.body?.title ||
      req.query?.slug ||
      req.query?.id;

    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const result = catalogService.deletePost(slugOrId, { actorEmail });

    // Also trigger mutationService.deleteBlog if available
    try {
      const { mutationService } = await import('../services/mutationService.js');
      if (slugOrId) {
        await mutationService.deleteBlog(slugOrId, actorEmail);
      }
    } catch (e) {}

    return res.json({
      success: true,
      ok: true,
      message: 'Blog post deleted successfully',
      post: result?.post,
    });
  } catch (err) {
    console.error('Delete post error:', err);
    res.status(500).json({ success: false, ok: false, error: err.message });
  }
};

router.delete('/post/:slug', authenticateToken, handleDeletePost);
router.delete('/post', authenticateToken, handleDeletePost);
router.delete('/posts/:slug', authenticateToken, handleDeletePost);
router.delete('/posts', authenticateToken, handleDeletePost);
router.delete('/blog/:id', authenticateToken, handleDeletePost);
router.delete('/blog', authenticateToken, handleDeletePost);

export default router;
