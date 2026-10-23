/**
 * IT Kingdom Bengaluru — Central Mutation Service
 *
 * All state modifications pass through this orchestrator.
 * It updates in-memory database store and writes through to Google Sheets API v4.
 */

import { memoryStore } from '../db.js';
import { upsertRow, appendRow } from './sheetService.js';

class MutationService {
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

    upsertRow('Bookings', foundKey, booking).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning on update for booking ${foundKey}:`, err.message)
    );

    return booking;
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
    const cleanId = String(id).trim();
    const lead = memoryStore.leads.get(cleanId);
    if (!lead) return null;

    if (updates.status) lead.status = updates.status;
    if (updates.notes !== undefined) lead.notes = updates.notes;
    if (updates.assignee !== undefined) lead.assignee = updates.assignee;
    lead.updatedAt = new Date().toISOString();

    memoryStore.leads.set(cleanId, lead);

    upsertRow('Leads', cleanId, lead).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for lead ${cleanId}:`, err.message)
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
    }).catch(() => {});

    return saved;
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
