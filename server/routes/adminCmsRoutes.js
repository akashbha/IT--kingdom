import express from 'express';
import { memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { mutationService } from '../services/mutationService.js';
import { settingsService } from '../services/settingsService.js';
import { catalogService } from '../services/catalogService.js';
import { sendStatusChangeEmail } from '../services/emailService.js';

const router = express.Router();

// Enforce JWT authentication on all /api/admin routes
router.use(authenticateToken);

/**
 * GET /api/admin/stats
 * Aggregated data for Dashboard (Today's Bookings, Pending Repairs, Revenue, New Leads)
 */
router.get('/stats', (req, res) => {
  try {
    const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const allBookings = Array.from(memoryStore.bookings.values());
    const allLeads = Array.from(memoryStore.leads.values());
    const allBenchJobs = Array.from(memoryStore.benchJobs.values());
    const allPayments = memoryStore.payments ? Array.from(memoryStore.payments.values()) : [];
    const allProducts = catalogService.getAllProducts();
    const allServices = catalogService.getAllServices();

    // 1. Today's Bookings
    const todaysBookings = allBookings.filter((b) => {
      const createdDate = b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : '';
      return createdDate === todayStr;
    }).length;

    // 2. Pending Repairs & Bench Jobs
    const pendingRepairs = allBookings.filter((b) => {
      const s = (b.status || '').toLowerCase();
      return s !== 'completed' && s !== 'delivered' && s !== 'cancelled';
    }).length;

    const pendingBenchJobs = allBenchJobs.filter((j) => {
      const s = (j.status || '').toLowerCase();
      return s !== 'ready' && s !== 'delivered' && s !== 'completed';
    }).length;

    // 3. Calculated Revenue
    let revenue = 0;
    for (const p of allPayments) {
      if (p.status === 'captured' || p.status === 'paid' || p.status === 'success') {
        revenue += Number(p.amount || 0);
      }
    }
    if (revenue === 0 && memoryStore.orders && memoryStore.orders.size > 0) {
      for (const o of memoryStore.orders.values()) {
        if (o.paymentStatus === 'paid' || o.fulfillmentStatus === 'delivered') {
          revenue += Number(o.totalAmount || 0);
        }
      }
    }

    // 4. New Leads
    const newLeads = allLeads.filter((l) => (l.status || 'New').toLowerCase() === 'new').length;

    // Recent Bookings (latest 5)
    const recentBookings = [...allBookings]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5)
      .map((b) => ({
        token: b.tokenId || b.token,
        tokenId: b.tokenId || b.token,
        name: b.customerName || b.name,
        customerName: b.customerName || b.name,
        device: b.brandModel || b.deviceType || 'Laptop',
        deviceType: b.deviceType,
        status: b.status || 'Received',
        createdAt: b.createdAt,
      }));

    // Recent Leads (latest 5)
    const recentLeads = [...allLeads]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5)
      .map((l) => ({
        leadId: l._id || l.tokenId,
        name: l.name || l.contactName,
        company: l.company || l.companyName || 'Individual',
        requirement: l.requirementType || l.serviceCategory || l.message || 'General Enquiry',
        source: l.source || 'Contact',
        createdAt: l.createdAt,
      }));

    res.json({
      success: true,
      stats: {
        todaysBookings,
        pendingRepairs: pendingRepairs || pendingBenchJobs,
        pendingBenchJobs,
        revenue,
        newLeads,
        totalProducts: allProducts.length,
        totalServices: allServices.length,
        totalBookings: allBookings.length,
        totalLeads: allLeads.length,
      },
      // Convenience top-level fields for direct access
      todaysBookings,
      pendingRepairs: pendingRepairs || pendingBenchJobs,
      pendingBenchJobs,
      revenue,
      newLeads,
      totalProducts: allProducts.length,
      totalServices: allServices.length,
      recentBookings,
      recentLeads,
    });
  } catch (err) {
    console.error('Stats fetch error:', err);
    res.status(500).json({ success: false, error: 'Failed to calculate stats' });
  }
});

/**
 * CRUD /api/admin/settings
 */
router.get('/settings', async (req, res) => {
  const data = await settingsService.getSettings();
  res.json({ success: true, settings: data.settings, revision: data.revision, updatedAt: data.updatedAt });
});

const handleSettingsUpdate = async (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const result = await settingsService.updateSettings(req.body || {}, actorEmail);
    res.json({
      success: true,
      message: 'SiteSettings updated successfully',
      settings: result.settings,
      revision: result.revision,
      updatedAt: result.updatedAt,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

router.post('/settings', handleSettingsUpdate);
router.put('/settings', handleSettingsUpdate);
router.patch('/settings', handleSettingsUpdate);

/**
 * CRUD /api/admin/services
 */
router.get('/services', (req, res) => {
  // Combine memoryStore services with catalogService services
  const map = new Map();
  for (const s of catalogService.getAllServices()) {
    map.set(s.slug || s.id, {
      ID: s.slug || s.id,
      id: s.slug || s.id,
      Title: s.name || s.title,
      title: s.name || s.title,
      Slug: s.slug,
      slug: s.slug,
      Category: s.category || 'Laptop Repair',
      category: s.category || 'Laptop Repair',
      Description: s.short || s.description,
      description: s.short || s.description,
      IconName: s.icon || s.iconName || 'laptop_chromebook',
      iconName: s.icon || s.iconName || 'laptop_chromebook',
      Features: s.features || [],
      Active: s.active !== false && s.isPublished !== false,
      active: s.active !== false && s.isPublished !== false,
    });
  }
  for (const [k, s] of memoryStore.services.entries()) {
    map.set(k, {
      ID: s.ID || s.id || k,
      id: s.id || k,
      Title: s.Title || s.title || s.name,
      title: s.title || s.name,
      Slug: s.Slug || s.slug || k,
      slug: s.slug || k,
      Category: s.Category || s.category,
      category: s.category,
      Description: s.Description || s.description || s.short,
      description: s.description || s.short,
      IconName: s.IconName || s.iconName || s.icon || 'laptop_chromebook',
      iconName: s.iconName || s.icon || 'laptop_chromebook',
      Features: s.Features || s.features || [],
      Active: s.Active !== false && s.active !== false,
      active: s.Active !== false && s.active !== false,
    });
  }
  const services = Array.from(map.values());
  res.json({ success: true, items: services, services, total: services.length });
});

router.post('/services', async (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const saved = await mutationService.saveService(req.body, actorEmail);
    catalogService.saveService(saved, actorEmail);
    res.status(201).json({ success: true, service: saved, message: 'Service saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const handleServiceUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const saved = await mutationService.saveService({ ...req.body, id, ID: id }, actorEmail);
    catalogService.saveService(saved, actorEmail);
    res.json({ success: true, service: saved, message: 'Service updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
router.patch('/services/:id', handleServiceUpdate);
router.put('/services/:id', handleServiceUpdate);

router.delete('/services/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    await mutationService.deleteService(id, actorEmail);
    catalogService.deleteService(id, actorEmail);
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * CRUD /api/admin/products
 */
router.get('/products', (req, res) => {
  const map = new Map();
  for (const p of catalogService.getAllProducts()) {
    const key = p.code || p.sku || p.id || p.name;
    map.set(key, {
      ID: key,
      id: key,
      code: key,
      sku: key,
      Name: p.name || p.title,
      name: p.name || p.title,
      Category: p.category || 'Refurbished',
      category: p.category || 'Refurbished',
      Price: p.price || '',
      price: p.price || '',
      Condition: p.condition || 'Tested Grade A',
      condition: p.condition || 'Tested Grade A',
      Description: p.description || '',
      description: p.description || '',
      ImageURL: p.image || p.imageUrl || '',
      imageUrl: p.image || p.imageUrl || '',
      image: p.image || p.imageUrl || '',
      StockStatus: p.stockStatus || (p.inStock !== false ? 'In Stock' : 'Out of Stock'),
      stockStatus: p.stockStatus || (p.inStock !== false ? 'In Stock' : 'Out of Stock'),
      inStock: p.inStock !== false,
      Warranty: p.warranty || '6 Months Doorstep Warranty',
      warranty: p.warranty || '6 Months Doorstep Warranty',
    });
  }
  for (const [k, p] of memoryStore.products.entries()) {
    map.set(k, {
      ID: p.ID || p.id || k,
      id: p.id || k,
      code: p.id || k,
      sku: p.id || k,
      Name: p.Name || p.name || p.title,
      name: p.name || p.title,
      Category: p.Category || p.category,
      category: p.category,
      Price: p.Price || p.price || '',
      price: p.price || '',
      Condition: p.Condition || p.condition || 'New',
      condition: p.condition || 'New',
      Description: p.Description || p.description || '',
      description: p.description || '',
      ImageURL: p.ImageURL || p.imageUrl || p.image || '',
      imageUrl: p.imageUrl || p.image || '',
      image: p.imageUrl || p.image || '',
      StockStatus: p.StockStatus || p.stockStatus || (p.inStock !== false ? 'In Stock' : 'Out of Stock'),
      stockStatus: p.stockStatus || (p.inStock !== false ? 'In Stock' : 'Out of Stock'),
      inStock: p.inStock !== false,
      Warranty: p.Warranty || p.warranty || '1 Year',
      warranty: p.warranty || '1 Year',
    });
  }
  const products = Array.from(map.values());
  res.json({ success: true, items: products, products, total: products.length });
});

router.post('/products', async (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const saved = await mutationService.saveProduct(req.body, actorEmail);
    catalogService.saveProduct(saved, actorEmail);
    res.status(201).json({ success: true, product: saved, message: 'Product saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const handleProductUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const saved = await mutationService.saveProduct({ ...req.body, id, ID: id }, actorEmail);
    catalogService.saveProduct(saved, actorEmail);
    res.json({ success: true, product: saved, message: 'Product updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
router.patch('/products/:id', handleProductUpdate);
router.put('/products/:id', handleProductUpdate);

router.delete('/products/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    await mutationService.deleteProduct(id, actorEmail);
    catalogService.deleteProduct(id, actorEmail);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * CRUD /api/admin/blog
 */
router.get('/blog', (req, res) => {
  const map = new Map();
  for (const post of catalogService.getAllPosts()) {
    const key = post.slug || post.id || post.title;
    map.set(key, {
      ID: key,
      id: key,
      Title: post.title,
      title: post.title,
      Slug: post.slug,
      slug: post.slug,
      Category: post.category || 'Maintenance & Thermal Care',
      category: post.category || 'Maintenance & Thermal Care',
      Content: post.body || post.content || '',
      content: post.body || post.content || '',
      body: post.body || post.content || '',
      CoverImage: post.image || post.coverImage || '',
      coverImage: post.image || post.coverImage || '',
      image: post.image || post.coverImage || '',
      Author: post.author || 'IT Kingdom Engineering Desk',
      author: post.author || 'IT Kingdom Engineering Desk',
      Published: post.date || post.published || new Date().toISOString(),
      published: post.date || post.published || new Date().toISOString(),
      Status: post.status || (post.isPublished !== false ? 'Published' : 'Draft'),
      status: post.status || (post.isPublished !== false ? 'Published' : 'Draft'),
      isPublished: post.isPublished !== false,
    });
  }
  for (const [k, p] of memoryStore.blog.entries()) {
    map.set(k, {
      ID: p.ID || p.id || k,
      id: p.id || k,
      Title: p.Title || p.title,
      title: p.title,
      Slug: p.Slug || p.slug || k,
      slug: p.slug || k,
      Category: p.Category || p.category,
      category: p.category,
      Content: p.Content || p.content || p.body,
      content: p.content || p.body,
      body: p.content || p.body,
      CoverImage: p.CoverImage || p.coverImage || p.image,
      coverImage: p.coverImage || p.image,
      image: p.coverImage || p.image,
      Author: p.Author || p.author,
      author: p.author,
      Published: p.Published || p.published || p.date,
      published: p.published || p.date,
      Status: p.Status || p.status || 'Published',
      status: p.status || 'Published',
      isPublished: (p.Status || p.status) === 'Published',
    });
  }
  const posts = Array.from(map.values());
  res.json({ success: true, items: posts, posts, blog: posts, total: posts.length });
});

router.post('/blog', async (req, res) => {
  try {
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const saved = await mutationService.saveBlog(req.body, actorEmail);
    catalogService.savePost(saved, actorEmail);
    res.status(201).json({ success: true, post: saved, blog: saved, message: 'Blog post saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const handleBlogUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    const saved = await mutationService.saveBlog({ ...req.body, id, ID: id }, actorEmail);
    catalogService.savePost(saved, actorEmail);
    res.json({ success: true, post: saved, blog: saved, message: 'Blog post updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
router.patch('/blog/:id', handleBlogUpdate);
router.put('/blog/:id', handleBlogUpdate);

const handleDeleteCmsBlog = async (req, res) => {
  try {
    const id = req.params.id || req.body?.id || req.body?.slug || req.query?.id || req.query?.slug;
    const actorEmail = req.user?.email || 'admin@itkingdom.in';
    await mutationService.deleteBlog(id, actorEmail);
    if (typeof catalogService.deletePost === 'function') {
      catalogService.deletePost(id, { actorEmail });
    }
    res.json({ success: true, message: 'Blog post deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
router.delete('/blog/:id', handleDeleteCmsBlog);
router.delete('/blog', handleDeleteCmsBlog);

/**
 * GET & PATCH /api/admin/bookings/:token
 */
router.get('/bookings', (req, res) => {
  const list = Array.from(memoryStore.bookings.values()).sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  res.json({ success: true, items: list, bookings: list, total: list.length });
});

router.get('/bookings/:token', (req, res) => {
  const token = req.params.token.trim().toUpperCase();
  let booking = memoryStore.bookings.get(token);
  if (!booking) {
    for (const [k, v] of memoryStore.bookings.entries()) {
      if (k.toUpperCase() === token) {
        booking = v;
        break;
      }
    }
  }
  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking not found' });
  }
  res.json({ success: true, booking });
});

const handleBookingStatusUpdate = async (req, res) => {
  try {
    const token = req.params.token.trim();
    const { status, notes, technicianNotes, assignee, notifyCustomer = true } = req.body;
    const finalNotes = technicianNotes !== undefined ? technicianNotes : notes;

    const booking = await mutationService.updateBooking(token, {
      status,
      technicianNotes: finalNotes,
      assignee,
    }, req.user?.email || 'Admin');

    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }

    if (notifyCustomer) {
      sendStatusChangeEmail(booking, 'Previous', status, finalNotes).catch(() => {});
    }

    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

router.patch('/bookings/:token', handleBookingStatusUpdate);
router.put('/bookings/:token', handleBookingStatusUpdate);

router.delete('/bookings/:token', async (req, res) => {
  try {
    const token = req.params.token.trim();
    const result = await mutationService.deleteBooking(token, req.user?.email || 'Admin');
    if (!result) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }
    res.json({ success: true, message: `Booking #${result.token} deleted successfully`, token: result.token });
  } catch (err) {
    console.error('Delete booking error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET & PATCH /api/admin/benchjobs/:token
 */
router.get('/benchjobs', (req, res) => {
  const list = Array.from(memoryStore.benchJobs.values()).sort(
    (a, b) => new Date(b.dateIn || 0) - new Date(a.dateIn || 0)
  );
  res.json({ success: true, items: list, benchJobs: list, total: list.length });
});

router.get('/benchjobs/:token', (req, res) => {
  const token = req.params.token.trim().toUpperCase();
  let job = memoryStore.benchJobs.get(token);
  if (!job) {
    for (const [k, v] of memoryStore.benchJobs.entries()) {
      if (k.toUpperCase() === token) {
        job = v;
        break;
      }
    }
  }
  if (!job) {
    return res.status(404).json({ success: false, error: 'Bench job not found' });
  }
  res.json({ success: true, benchJob: job, job });
});

router.patch('/benchjobs/:token', async (req, res) => {
  try {
    const token = req.params.token.trim();
    const { status, technician, dateOut, issue, device } = req.body;
    const updated = await mutationService.updateBenchJob(token, {
      status,
      technician,
      dateOut,
      issue,
      device,
    }, req.user?.email || 'Admin');

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Bench job not found' });
    }

    res.json({ success: true, benchJob: updated, job: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET & PATCH /api/admin/leads
 */
router.get('/leads', (req, res) => {
  const list = Array.from(memoryStore.leads.values()).sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  res.json({ success: true, items: list, leads: list, total: list.length });
});

const handleLeadUpdate = async (req, res) => {
  try {
    const id = req.params.id || req.body._id || req.body.leadId;
    if (!id) {
      return res.status(400).json({ success: false, error: 'Lead ID is required' });
    }
    const { status, notes, assignee } = req.body;
    const updated = await mutationService.updateLead(id, { status, notes, assignee });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }
    res.json({ success: true, lead: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

router.patch('/leads/:id', handleLeadUpdate);
router.patch('/leads', handleLeadUpdate);

export default router;
