import express from 'express';
import jwt from 'jsonwebtoken';
import { memoryStore } from '../db.js';
import { JWT_SECRET } from '../middleware/auth.js';
import { upsertRow, deleteRowFromSheet } from '../services/sheetService.js';
import { mutationService } from '../services/mutationService.js';

const publicRouter = express.Router();
export const adminProductsRouter = express.Router();

const ALLOWED_ADMIN = 'itkingdom.support.in@gmail.com';

/**
 * Strict JWT Verification Middleware for Admin Products API
 * Verifies itk_token cookie or Authorization header.
 * Only allows itkingdom.support.in@gmail.com.
 */
export function verifyStrictAdmin(req, res, next) {
  let token = null;

  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.itk_token) {
    token = req.cookies.itk_token;
  } else if (req.headers['itk_token']) {
    token = req.headers['itk_token'];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Access token is missing' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;

    const email = (decoded.email || '').trim().toLowerCase();
    if (email !== ALLOWED_ADMIN) {
      return res.status(403).json({
        success: false,
        error: `Forbidden: Access restricted to ${ALLOWED_ADMIN}`,
      });
    }

    next();
  } catch (err) {
    return res.status(403).json({ success: false, error: 'Forbidden: Invalid or expired access token' });
  }
}

// -------------------------------------------------------------
// 2.1 Public API (No Auth)
// -------------------------------------------------------------

/**
 * GET /api/products
 * Query params: ?category=Laptops&condition=Refurbished&search=dell
 * Logic: Filter Products where Active == TRUE.
 * Response: Array of product objects.
 */
publicRouter.get('/', (req, res) => {
  try {
    const all = Array.from(memoryStore.products.values());
    let filtered = all.filter((p) => p.active === true || String(p.Active).toUpperCase() === 'TRUE');

    const { category, condition, search } = req.query;

    if (category && String(category).trim().toLowerCase() !== 'all') {
      const catTarget = String(category).trim().toLowerCase();
      filtered = filtered.filter(
        (p) => (p.category || '').toLowerCase() === catTarget
      );
    }

    if (condition && String(condition).trim().toLowerCase() !== 'all') {
      const condTarget = String(condition).trim().toLowerCase();
      filtered = filtered.filter(
        (p) => (p.condition || '').toLowerCase() === condTarget
      );
    }

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      filtered = filtered.filter((p) => {
        const name = (p.name || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        const cat = (p.category || '').toLowerCase();
        return name.includes(q) || desc.includes(q) || cat.includes(q);
      });
    }

    return res.json(filtered);
  } catch (err) {
    console.error('Error fetching public products:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/products/:id
 * Returns single product details.
 */
publicRouter.get('/:id', (req, res) => {
  try {
    const targetId = String(req.params.id).trim().toLowerCase();
    let product = null;

    for (const [k, p] of memoryStore.products.entries()) {
      if (
        k.toLowerCase() === targetId ||
        String(p.id || '').toLowerCase() === targetId ||
        String(p.code || '').toLowerCase() === targetId
      ) {
        product = p;
        break;
      }
    }

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    return res.json(product);
  } catch (err) {
    console.error('Error fetching product by ID:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// -------------------------------------------------------------
// 2.2 Admin API (Strictly JWT Protected)
// -------------------------------------------------------------
adminProductsRouter.use(verifyStrictAdmin);

/**
 * GET /api/admin/products
 * Returns ALL products (including Active == FALSE).
 */
adminProductsRouter.get('/', (req, res) => {
  try {
    const products = Array.from(memoryStore.products.values());
    return res.json(products);
  } catch (err) {
    console.error('Error fetching admin products:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * Helper to generate next PRD-XXX ID
 */
function generateNextProductId() {
  let maxId = 0;
  for (const [k, p] of memoryStore.products.entries()) {
    const idStr = String(p.id || p.ID || k);
    const match = idStr.match(/^PRD-(\d+)$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxId) maxId = num;
    }
  }
  const nextNum = maxId + 1;
  return `PRD-${String(nextNum).padStart(3, '0')}`;
}

/**
 * POST /api/admin/products
 * Body: { name, category, price, condition, description, imageUrl, stockStatus, warranty }
 * Logic: Generate new PRD-XXX ID. Append to Products tab. Set Active to TRUE.
 */
adminProductsRouter.post('/', async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      condition,
      description,
      imageUrl,
      stockStatus,
      warranty,
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, error: 'Product name is required' });
    }

    const newId = req.body.id || req.body.ID || generateNextProductId();
    const priceNum = Number(price) || 0;
    const nowIso = new Date().toISOString();

    const product = {
      id: newId,
      ID: newId,
      code: newId,
      sku: newId,
      name: String(name).trim(),
      Name: String(name).trim(),
      title: String(name).trim(),
      category: String(category || 'Laptops').trim(),
      Category: String(category || 'Laptops').trim(),
      price: priceNum,
      Price: priceNum,
      condition: String(condition || 'New').trim(),
      Condition: String(condition || 'New').trim(),
      description: String(description || '').trim(),
      Description: String(description || '').trim(),
      imageUrl: String(imageUrl || '').trim(),
      ImageURL: String(imageUrl || '').trim(),
      image: String(imageUrl || '').trim(),
      stockStatus: String(stockStatus || 'In Stock').trim(),
      StockStatus: String(stockStatus || 'In Stock').trim(),
      inStock: String(stockStatus || '').trim() !== 'Out of Stock',
      warranty: String(warranty || '1-Year Warranty').trim(),
      Warranty: String(warranty || '1-Year Warranty').trim(),
      active: true,
      Active: 'TRUE',
      createdAt: nowIso,
      CreatedAt: nowIso,
    };

    // Immediately update memoryStore cache
    memoryStore.products.set(newId, product);

    // Write-through to Google Sheets
    upsertRow('Products', newId, product).catch((err) => {
      console.warn(`[Products API] Sheet upsert warning for ${newId}:`, err.message);
    });

    mutationService
      .logAudit({
        actorEmail: req.user?.email || ALLOWED_ADMIN,
        action: 'CREATE_PRODUCT',
        entityType: 'Product',
        entityId: newId,
        details: { name: product.name, price: product.price, category: product.category },
      })
      .catch(() => {});

    return res.status(201).json({
      success: true,
      product,
      message: 'Product created successfully',
    });
  } catch (err) {
    console.error('Error creating product:', err);
    return res.status(500).json({ success: false, error: err.message || 'Internal server error' });
  }
});

/**
 * PATCH / PUT /api/admin/products/:id
 * Body: Accepts partial updates (e.g., just { price: 42000 } or { active: false }).
 * Logic: Find row by ID, update specific cells in Google Sheets.
 */
const handleUpdateProduct = async (req, res) => {
  try {
    const targetId = String(req.params.id).trim().toLowerCase();
    let productKey = null;
    let existing = null;

    for (const [k, p] of memoryStore.products.entries()) {
      if (
        k.toLowerCase() === targetId ||
        String(p.id || '').toLowerCase() === targetId ||
        String(p.code || '').toLowerCase() === targetId
      ) {
        productKey = k;
        existing = p;
        break;
      }
    }

    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const b = req.body;

    if (b.name !== undefined) {
      existing.name = String(b.name).trim();
      existing.Name = existing.name;
      existing.title = existing.name;
    }
    if (b.category !== undefined) {
      existing.category = String(b.category).trim();
      existing.Category = existing.category;
    }
    if (b.price !== undefined) {
      existing.price = Number(b.price) || 0;
      existing.Price = existing.price;
    }
    if (b.condition !== undefined) {
      existing.condition = String(b.condition).trim();
      existing.Condition = existing.condition;
    }
    if (b.description !== undefined) {
      existing.description = String(b.description).trim();
      existing.Description = existing.description;
    }
    if (b.imageUrl !== undefined || b.ImageURL !== undefined) {
      const img = String(b.imageUrl !== undefined ? b.imageUrl : b.ImageURL).trim();
      existing.imageUrl = img;
      existing.ImageURL = img;
      existing.image = img;
    }
    if (b.stockStatus !== undefined || b.StockStatus !== undefined) {
      const stock = String(b.stockStatus !== undefined ? b.stockStatus : b.StockStatus).trim();
      existing.stockStatus = stock;
      existing.StockStatus = stock;
      existing.inStock = stock !== 'Out of Stock';
    }
    if (b.warranty !== undefined || b.Warranty !== undefined) {
      existing.warranty = String(b.warranty !== undefined ? b.warranty : b.Warranty).trim();
      existing.Warranty = existing.warranty;
    }
    if (b.active !== undefined || b.Active !== undefined) {
      const activeVal = b.active !== undefined ? b.active : b.Active;
      const isAct =
        activeVal === true ||
        String(activeVal).toUpperCase() === 'TRUE' ||
        activeVal === 1 ||
        activeVal === '1';
      existing.active = isAct;
      existing.Active = isAct ? 'TRUE' : 'FALSE';
    }

    // Immediately update memoryStore cache
    memoryStore.products.set(productKey, existing);

    // Write-through update to Google Sheets
    upsertRow('Products', existing.id || productKey, existing).catch((err) => {
      console.warn(`[Products API] Sheet patch warning for ${productKey}:`, err.message);
    });

    mutationService
      .logAudit({
        actorEmail: req.user?.email || ALLOWED_ADMIN,
        action: 'UPDATE_PRODUCT',
        entityType: 'Product',
        entityId: existing.id || productKey,
        details: b,
      })
      .catch(() => {});

    return res.json({
      success: true,
      product: existing,
      message: 'Product updated successfully',
    });
  } catch (err) {
    console.error('Error updating product:', err);
    return res.status(500).json({ success: false, error: err.message || 'Internal server error' });
  }
};

adminProductsRouter.patch('/:id', handleUpdateProduct);
adminProductsRouter.put('/:id', handleUpdateProduct);

/**
 * DELETE /api/admin/products/:id
 * Logic: Find row by ID, delete the row from Google Sheets (or set Active to FALSE for soft delete).
 */
adminProductsRouter.delete('/:id', async (req, res) => {
  try {
    const targetId = String(req.params.id).trim().toLowerCase();
    let productKey = null;
    let existing = null;

    for (const [k, p] of memoryStore.products.entries()) {
      if (
        k.toLowerCase() === targetId ||
        String(p.id || '').toLowerCase() === targetId ||
        String(p.code || '').toLowerCase() === targetId
      ) {
        productKey = k;
        existing = p;
        break;
      }
    }

    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const deletedId = existing.id || productKey;

    // Immediately update memoryStore cache
    memoryStore.products.delete(productKey);
    if (existing.id && existing.id !== productKey) {
      memoryStore.products.delete(existing.id);
    }

    // Delete row from Google Sheets
    deleteRowFromSheet('Products', deletedId).catch((err) => {
      console.warn(`[Products API] Sheet delete warning for ${deletedId}:`, err.message);
    });

    mutationService
      .logAudit({
        actorEmail: req.user?.email || ALLOWED_ADMIN,
        action: 'DELETE_PRODUCT',
        entityType: 'Product',
        entityId: deletedId,
        details: { name: existing.name },
      })
      .catch(() => {});

    return res.json({
      success: true,
      message: `Product ${deletedId} deleted successfully`,
    });
  } catch (err) {
    console.error('Error deleting product:', err);
    return res.status(500).json({ success: false, error: err.message || 'Internal server error' });
  }
});

export default publicRouter;
