/**
 * IT Kingdom Bengaluru — Central Mutation Service
 *
 * All state modifications pass through this orchestrator.
 * It updates in-memory database store and writes through to Google Sheets API v4.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { memoryStore } from '../db.js';
import { upsertRow, appendRow, deleteRowFromSheet } from './sheetService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class MutationService {
  /**
   * Persist current bookings map to local bookings.json safely
   */
  saveBookingsToDisk() {
    try {
      const bookingsPath = path.resolve(__dirname, '../data/bookings.json');
      const list = Array.from(memoryStore.bookings.values());
      fs.writeFileSync(bookingsPath, JSON.stringify(list, null, 2), 'utf8');
    } catch (err) {
      console.warn('⚠️ [MutationService] Failed to persist bookings to bookings.json:', err.message);
    }
  }

  /**
   * Create or update a Booking and write-through to Bookings sheet
   */
  async saveBooking(data) {
    const at = new Date();
    const token = data.tokenId;
    const existing = memoryStore.bookings.get(token) || {};

    const saved = {
      ...existing,
      ...data,
      updatedAt: at,
      _id: existing._id || `mem-book-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };

    memoryStore.bookings.set(token, saved);
    this.saveBookingsToDisk();

    // Asynchronous write-through to Google Sheets
    upsertRow('Bookings', token, saved).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for booking ${token}:`, err.message)
    );

    return saved;
  }

  /**
   * Update an existing booking by token or ID
   */
  async updateBooking(idOrToken, updates, updatedBy = 'Admin') {
    const cleanId = String(idOrToken).trim();
    let booking = null;
    let foundKey = null;

    for (const [k, v] of memoryStore.bookings.entries()) {
      if (k.toUpperCase() === cleanId.toUpperCase() || v._id === cleanId || v.phone === cleanId) {
        booking = v;
        foundKey = k;
        break;
      }
    }

    if (!booking) return null;

    const oldStatus = booking.status;
    const history = Array.isArray(booking.history) ? [...booking.history] : [];

    if (updates.status && updates.status !== oldStatus) {
      booking.status = updates.status;
      history.push({
        status: updates.status,
        timestamp: new Date().toISOString(),
        updatedBy: updatedBy || 'Admin',
        note: updates.notes || updates.technicianNotes || `Status updated from ${oldStatus} to ${updates.status}`,
      });
      booking.history = history;
    }

    if (updates.technicianNotes !== undefined) booking.technicianNotes = updates.technicianNotes;
    if (updates.brandModel !== undefined) booking.brandModel = updates.brandModel;
    if (updates.deviceType !== undefined) booking.deviceType = updates.deviceType;
    if (updates.address !== undefined) booking.address = updates.address;
    if (updates.assignee !== undefined) booking.assignee = updates.assignee;
    booking.updatedAt = new Date().toISOString();

    memoryStore.bookings.set(foundKey, booking);
    this.saveBookingsToDisk();

    upsertRow('Bookings', foundKey, booking).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning on update for booking ${foundKey}:`, err.message)
    );

    return booking;
  }

  /**
   * Delete an existing booking by token or ID
   */
  async deleteBooking(idOrToken, deletedBy = 'Admin') {
    const cleanId = String(idOrToken).trim();
    let foundKey = null;
    let booking = null;

    for (const [k, v] of memoryStore.bookings.entries()) {
      if (k.toUpperCase() === cleanId.toUpperCase() || v._id === cleanId || (v.tokenId && v.tokenId.toUpperCase() === cleanId.toUpperCase())) {
        foundKey = k;
        booking = v;
        break;
      }
    }

    if (!foundKey) return null;

    // Remove from in-memory store
    memoryStore.bookings.delete(foundKey);

    // Persist removal to local disk
    this.saveBookingsToDisk();

    // Asynchronously delete row from Google Sheets
    deleteRowFromSheet('Bookings', foundKey).catch((err) =>
      console.warn(`[MutationService] Sheet delete warning for booking ${foundKey}:`, err.message)
    );

    // Audit log
    this.saveAuditLog({
      action: 'DELETE_BOOKING',
      entityType: 'Booking',
      entityId: foundKey,
      actorEmail: deletedBy || 'Admin',
      details: `Deleted booking ticket #${foundKey} (${booking.customerName || booking.name || 'Customer'})`,
    }).catch(() => {});

    return { success: true, token: foundKey };
  }

  /**
   * Create or update a Desktop Quote and write-through to DesktopQuotes sheet
   */
  async saveDesktopQuote(data) {
    const at = new Date();
    const quoteId = data.quoteId;
    const existing = memoryStore.quotes.get(quoteId) || {};

    const saved = {
      ...existing,
      ...data,
      updatedAt: at,
      _id: existing._id || `mem-quote-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };

    memoryStore.quotes.set(quoteId, saved);

    upsertRow('DesktopQuotes', quoteId, saved).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for quote ${quoteId}:`, err.message)
    );

    return saved;
  }

  /**
   * Update desktop quote status and admin notes
   */
  async updateDesktopQuote(idOrQuoteId, updates, updatedBy = 'Admin') {
    const cleanId = String(idOrQuoteId).trim();
    let quote = null;
    let foundKey = null;

    for (const [k, v] of memoryStore.quotes.entries()) {
      if (k.toUpperCase() === cleanId.toUpperCase() || v._id === cleanId) {
        quote = v;
        foundKey = k;
        break;
      }
    }

    if (!quote) return null;

    if (updates.status) quote.status = updates.status;
    if (updates.adminNotes !== undefined) quote.adminNotes = updates.adminNotes;
    if (updates.pdfDriveUrl !== undefined) quote.pdfDriveUrl = updates.pdfDriveUrl;
    if (updates.assignee !== undefined) quote.assignee = updates.assignee;
    quote.updatedAt = new Date().toISOString();

    memoryStore.quotes.set(foundKey, quote);

    upsertRow('DesktopQuotes', foundKey, quote).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for quote ${foundKey}:`, err.message)
    );

    return quote;
  }

  /**
   * Create or update Lead and write-through to Leads sheet
   */
  async saveLead(data) {
    const at = new Date();
    const id = data._id || `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const saved = {
      ...data,
      _id: id,
      updatedAt: at,
      createdAt: data.createdAt || at,
    };

    memoryStore.leads.set(id, saved);

    upsertRow('Leads', id, saved).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for lead ${id}:`, err.message)
    );

    return saved;
  }

  /**
   * Update lead status and internal notes
   */
  async updateLead(id, updates) {
    const cleanId = String(id || '').trim();
    if (!cleanId) return null;

    const cleanPhone = cleanId.replace(/\D/g, '').slice(-10);
    let lead = memoryStore.leads.get(cleanId);
    let foundKey = cleanId;

    if (!lead) {
      for (const [k, v] of memoryStore.leads.entries()) {
        const vPhone = (v.phone || '').replace(/\D/g, '').slice(-10);
        if (
          k.toLowerCase() === cleanId.toLowerCase() ||
          v._id === cleanId ||
          (v.tokenId && v.tokenId.toLowerCase() === cleanId.toLowerCase()) ||
          (v.leadId && v.leadId.toLowerCase() === cleanId.toLowerCase()) ||
          (cleanPhone && vPhone === cleanPhone) ||
          String(v.row) === cleanId
        ) {
          lead = v;
          foundKey = k;
          break;
        }
      }
    }

    if (!lead) return null;

    if (updates.status) lead.status = updates.status;
    if (updates.notes !== undefined) lead.notes = updates.notes;
    if (updates.assignee !== undefined) lead.assignee = updates.assignee;
    lead.updatedAt = new Date().toISOString();

    memoryStore.leads.set(foundKey, lead);

    upsertRow('Leads', foundKey, lead).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for lead ${foundKey}:`, err.message)
    );

    return lead;
  }

  /**
   * Save internal notification and write-through to Notifications sheet
   */
  async saveNotification(data) {
    const id = data._id || `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const saved = {
      ...data,
      _id: id,
      isRead: Boolean(data.isRead),
      createdAt: data.createdAt || new Date(),
    };

    memoryStore.notifications.set(id, saved);

    upsertRow('Notifications', id, saved).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for notification ${id}:`, err.message)
    );

    return saved;
  }

  async markNotificationRead(id) {
    const notif = memoryStore.notifications.get(id);
    if (!notif) return null;

    notif.isRead = true;
    memoryStore.notifications.set(id, notif);

    upsertRow('Notifications', id, notif).catch(() => {});
    return notif;
  }

  /**
   * Upsert admin user
   */
  async upsertUser(data) {
    const email = String(data.email).toLowerCase().trim();
    const existing = memoryStore.users.get(email) || {};

    const saved = {
      ...existing,
      ...data,
      email,
      updatedAt: new Date(),
    };

    memoryStore.users.set(email, saved);

    upsertRow('Users', email, {
      email: saved.email,
      name: saved.name || '',
      role: saved.role || 'admin',
      isActive: saved.isActive !== false,
      lastLogin: saved.lastLogin || new Date().toISOString(),
      createdAt: saved.createdAt || new Date().toISOString(),
      passwordHash: saved.passwordHash || '',
    }).catch(() => {});

    return saved;
  }

  /**
   * BenchJobs CRUD
   */
  async saveBenchJob(data) {
    const token = data.Token || data.token || data.tokenId;
    if (!token) throw new Error('Token is required for BenchJob');
    const existing = memoryStore.benchJobs.get(token) || {};
    const saved = {
      ...existing,
      ...data,
      token,
      tokenId: token,
      Token: token,
      dateIn: data.DateIn || data.dateIn || existing.dateIn || new Date().toISOString(),
      technician: data.Technician || data.technician || existing.technician || 'Unassigned',
      device: data.Device || data.device || existing.device || '',
      issue: data.Issue || data.issue || existing.issue || '',
      status: data.Status || data.status || existing.status || 'Pending',
      dateOut: data.DateOut || data.dateOut || existing.dateOut || '',
      updatedAt: new Date().toISOString(),
    };
    memoryStore.benchJobs.set(token, saved);
    upsertRow('BenchJobs', token, saved).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for benchjob ${token}:`, err.message)
    );
    return saved;
  }

  async updateBenchJob(token, updates, updatedBy = 'Admin') {
    const cleanToken = String(token).trim();
    let job = memoryStore.benchJobs.get(cleanToken);
    if (!job) {
      for (const [k, v] of memoryStore.benchJobs.entries()) {
        if (k.toUpperCase() === cleanToken.toUpperCase()) {
          job = v;
          break;
        }
      }
    }
    if (!job) {
      const booking = memoryStore.bookings.get(cleanToken);
      job = {
        token: cleanToken,
        tokenId: cleanToken,
        Token: cleanToken,
        dateIn: booking?.createdAt || new Date().toISOString(),
        technician: 'Unassigned',
        device: booking ? `${booking.deviceType || ''} ${booking.brandModel || ''}`.trim() : '',
        issue: booking?.issueDescription || booking?.symptoms || '',
        status: 'Pending',
        dateOut: '',
      };
    }
    const oldStatus = job.status;
    const updated = {
      ...job,
      ...updates,
      token: cleanToken,
      status: updates.status || updates.Status || job.status,
      technician: updates.technician || updates.Technician || job.technician,
      dateOut: updates.dateOut || updates.DateOut || (updates.status === 'Ready' || updates.status === 'Completed' ? new Date().toISOString() : job.dateOut),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.benchJobs.set(cleanToken, updated);
    upsertRow('BenchJobs', cleanToken, updated).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for benchjob ${cleanToken}:`, err.message)
    );
    this.logAudit({
      actorEmail: updatedBy,
      action: 'UPDATE_BENCH_JOB',
      entityType: 'BenchJob',
      entityId: cleanToken,
      details: { oldStatus, newStatus: updated.status, technician: updated.technician },
    }).catch(() => {});
    return updated;
  }

  /**
   * Blog CRUD
   */
  async saveBlog(data, actorEmail = 'Admin') {
    const id = data.ID || data.id || `blog-${Date.now()}`;
    const slug = data.Slug || data.slug || id;
    const post = {
      ID: id,
      id,
      Title: data.Title || data.title || '',
      title: data.Title || data.title || '',
      Slug: slug,
      slug,
      Category: data.Category || data.category || 'General',
      category: data.Category || data.category || 'General',
      Content: data.Content || data.content || data.body || '',
      content: data.Content || data.content || data.body || '',
      body: data.Content || data.content || data.body || '',
      CoverImage: data.CoverImage || data.coverImage || data.image || '',
      coverImage: data.CoverImage || data.coverImage || data.image || '',
      image: data.CoverImage || data.coverImage || data.image || '',
      Author: data.Author || data.author || 'IT Kingdom Desk',
      author: data.Author || data.author || 'IT Kingdom Desk',
      Published: data.Published || data.published || data.date || new Date().toISOString(),
      published: data.Published || data.published || data.date || new Date().toISOString(),
      date: data.Published || data.published || data.date || new Date().toLocaleDateString('en-IN'),
      Status: data.Status || data.status || 'Published',
      status: data.Status || data.status || 'Published',
      isPublished: (data.Status || data.status) === 'Published',
      updatedAt: new Date().toISOString(),
    };
    memoryStore.blog.set(id, post);
    if (slug) memoryStore.blog.set(slug, post);
    upsertRow('Blog', id, post).catch(() => {});
    this.logAudit({
      actorEmail,
      action: 'SAVE_BLOG',
      entityType: 'Blog',
      entityId: id,
      details: { title: post.title, slug: post.slug, status: post.status },
    }).catch(() => {});
    return post;
  }

  async deleteBlog(id, actorEmail = 'Admin') {
    const post = memoryStore.blog.get(id);
    if (post) {
      post.status = 'Draft';
      post.Status = 'Draft';
      post.isPublished = false;
      memoryStore.blog.delete(id);
      if (post.slug) memoryStore.blog.delete(post.slug);
      upsertRow('Blog', id, post).catch(() => {});
      this.logAudit({
        actorEmail,
        action: 'DELETE_BLOG',
        entityType: 'Blog',
        entityId: id,
      }).catch(() => {});
      return true;
    }
    return false;
  }

  /**
   * Product CRUD
   */
  async saveProduct(data, actorEmail = 'Admin') {
    const id = data.ID || data.id || data.sku || data.code || `PROD-${Date.now()}`;
    const product = {
      ID: id,
      id,
      code: id,
      sku: id,
      Name: data.Name || data.name || data.title || '',
      name: data.Name || data.name || data.title || '',
      title: data.Name || data.name || data.title || '',
      Category: data.Category || data.category || 'IT Accessories',
      category: data.Category || data.category || 'IT Accessories',
      Price: data.Price || data.price || '',
      price: data.Price || data.price || '',
      Condition: data.Condition || data.condition || 'New',
      condition: data.Condition || data.condition || 'New',
      Description: data.Description || data.description || '',
      description: data.Description || data.description || '',
      ImageURL: data.ImageURL || data.imageUrl || data.image || '',
      imageUrl: data.ImageURL || data.imageUrl || data.image || '',
      image: data.ImageURL || data.imageUrl || data.image || '',
      StockStatus: data.StockStatus || data.stockStatus || (data.inStock !== false ? 'In Stock' : 'Out of Stock'),
      stockStatus: data.StockStatus || data.stockStatus || (data.inStock !== false ? 'In Stock' : 'Out of Stock'),
      inStock: (data.StockStatus || data.stockStatus) !== 'Out of Stock' && data.inStock !== false,
      Warranty: data.Warranty || data.warranty || '1 Year',
      warranty: data.Warranty || data.warranty || '1 Year',
      updatedAt: new Date().toISOString(),
    };
    memoryStore.products.set(id, product);
    upsertRow('Products', id, product).catch(() => {});
    this.logAudit({
      actorEmail,
      action: 'SAVE_PRODUCT',
      entityType: 'Product',
      entityId: id,
      details: { name: product.name, category: product.category, stockStatus: product.stockStatus },
    }).catch(() => {});
    return product;
  }

  async deleteProduct(id, actorEmail = 'Admin') {
    const prod = memoryStore.products.get(id);
    if (prod) {
      prod.stockStatus = 'Out of Stock';
      prod.StockStatus = 'Out of Stock';
      prod.inStock = false;
      memoryStore.products.delete(id);
      upsertRow('Products', id, prod).catch(() => {});
      this.logAudit({
        actorEmail,
        action: 'DELETE_PRODUCT',
        entityType: 'Product',
        entityId: id,
      }).catch(() => {});
      return true;
    }
    return false;
  }

  /**
   * Service CRUD
   */
  async saveService(data, actorEmail = 'Admin') {
    const id = data.ID || data.id || data.slug || `srv-${Date.now()}`;
    const slug = data.Slug || data.slug || id;
    const service = {
      ID: id,
      id,
      Title: data.Title || data.title || data.name || '',
      title: data.Title || data.title || data.name || '',
      name: data.Title || data.title || data.name || '',
      Slug: slug,
      slug,
      Category: data.Category || data.category || 'Laptop Repair',
      category: data.Category || data.category || 'Laptop Repair',
      Description: data.Description || data.description || data.short || '',
      description: data.Description || data.description || data.short || '',
      short: data.Description || data.description || data.short || '',
      long: data.long || data.Description || data.description || '',
      IconName: data.IconName || data.iconName || data.icon || 'laptop_chromebook',
      iconName: data.IconName || data.iconName || data.icon || 'laptop_chromebook',
      icon: data.IconName || data.iconName || data.icon || 'laptop_chromebook',
      Features: data.Features || data.features || [],
      features: data.Features || data.features || [],
      Active: data.Active !== false && data.active !== false,
      active: data.Active !== false && data.active !== false,
      isPublished: data.Active !== false && data.active !== false,
      updatedAt: new Date().toISOString(),
    };
    memoryStore.services.set(id, service);
    if (slug) memoryStore.services.set(slug, service);
    upsertRow('Services', id, service).catch(() => {});
    this.logAudit({
      actorEmail,
      action: 'SAVE_SERVICE',
      entityType: 'Service',
      entityId: id,
      details: { title: service.title, slug: service.slug, active: service.active },
    }).catch(() => {});
    return service;
  }

  async deleteService(id, actorEmail = 'Admin') {
    const srv = memoryStore.services.get(id);
    if (srv) {
      srv.active = false;
      srv.Active = false;
      srv.isPublished = false;
      memoryStore.services.delete(id);
      if (srv.slug) memoryStore.services.delete(srv.slug);
      upsertRow('Services', id, srv).catch(() => {});
      this.logAudit({
        actorEmail,
        action: 'DELETE_SERVICE',
        entityType: 'Service',
        entityId: id,
      }).catch(() => {});
      return true;
    }
    return false;
  }

  /**
   * Append audit log entry
   */
  async logAudit(data) {
    const id = `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const entry = {
      _id: id,
      actorEmail: data.actorEmail || 'system',
      action: data.action || 'UNKNOWN',
      entityType: data.entityType || 'General',
      entityId: String(data.entityId || ''),
      details: typeof data.details === 'object' ? JSON.stringify(data.details) : String(data.details || ''),
      ipAddress: data.ipAddress || '',
      createdAt: new Date().toISOString(),
    };

    memoryStore.auditLogs.push(entry);
    if (memoryStore.auditLogs.length > 500) {
      memoryStore.auditLogs.shift();
    }

    appendRow('AuditLogs', entry).catch(() => {});
    return entry;
  }
}

export const mutationService = new MutationService();
