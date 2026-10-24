import express from 'express';
import { catalogService } from '../services/catalogService.js';
import { noCacheAdmin } from '../middleware/noCacheAdmin.js';

const router = express.Router();

router.use(noCacheAdmin);

/**
 * GET /api/public/products
 * Returns active hardware & spares catalog (only published & in-stock items)
 */
router.get('/products', (req, res) => {
  const products = catalogService.getPublicProducts();
  res.json({ success: true, products });
});

/**
 * GET /api/public/services
 * Returns live repair service catalog (only published items)
 */
router.get('/services', (req, res) => {
  const services = catalogService.getPublicServices();
  res.json({ success: true, services });
});

/**
 * GET /api/public/accessories or /api/accessories
 * Returns verified IT accessories items
 */
router.get('/accessories', (req, res) => {
  const categoryFilter = req.query.category;
  let items = catalogService.getPublicAccessories();
  if (categoryFilter && categoryFilter.toLowerCase() !== 'all') {
    items = items.filter(
      (item) => item.category?.toLowerCase() === categoryFilter.toLowerCase()
    );
  }
  res.json({ success: true, data: items });
});

/**
 * GET /api/public/blog
 * Returns published technical repair articles (only published posts)
 */
router.get('/blog', (req, res) => {
  const posts = catalogService.getPublicPosts();
  res.json({ success: true, posts });
});

/**
 * GET /api/public/track/:tokenId
 * Public tracking alias
 */
router.get('/track/:tokenId', async (req, res) => {
  const { trackBookingByToken } = await import('./bookingRoutes.js');
  return trackBookingByToken(req, res);
});

export default router;
