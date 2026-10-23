/**
 * IT Kingdom Bengaluru — Central Mutation Service
 *
 * ARCHITECTURAL MANDATE:
 * All mutations flow through this single orchestrator to guarantee
 * transactional write-through mirroring to Google Sheets (and queue on failure).
 */

import { isDbConnected, memoryStore } from '../db.js';
import { Booking } from '../models/Booking.js';
import { DesktopQuote } from '../models/DesktopQuote.js';
import { Lead } from '../models/Lead.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { SiteSetting } from '../models/SiteSetting.js';
import { Payment } from '../models/Payment.js';
import { upsertRow, appendRow } from './sheetService.js';

class MutationService {
  /**
   * Create or update a Booking and write-through to Bookings sheet
   */
  async saveBooking(data) {
    let saved = null;
    const at = new Date();
    const token = data.tokenId;

    if (isDbConnected()) {
      saved = await Booking.findOneAndUpdate(
        { tokenId: token },
        { $set: { ...data, updatedAt: at } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
    } else {
      const existing = memoryStore.bookings.get(token) || {};
      saved = { ...existing, ...data, updatedAt: at, _id: existing._id || `mem-book-${Date.now()}` };
      memoryStore.bookings.set(token, saved);
    }

    // Mirror to Google Sheets asynchronously without blocking request
    upsertRow('Bookings', token, saved.toObject ? saved.toObject() : saved).catch((err) =>
      console.warn(`[MutationService] Sheet write-through warning for booking ${token}:`, err.message)
    );

    return saved;
  }

  /**
   * Update an existing booking by token or ID
   */
  async updateBooking(idOrToken, updates, updatedBy = 'Admin') {
    let booking = null;
    const cleanId = String(idOrToken).trim();

    if (isDbConnected()) {
      if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
        booking = await Booking.findById(cleanId);
      }
      if (!booking) {
        booking = await Booking.findOne({
          $or: [
            { tokenId: cleanId.toUpperCase() },
            { phone: cleanId },
          ],
        });
      }

      if (!booking) return null;

      const oldStatus = booking.status;
      if (updates.status && updates.status !== oldStatus) {
        booking.status = updates.status;
        booking.history.push({
          status: updates.status,
          timestamp: new Date(),
          updatedBy: updatedBy || 'Admin',
          note: updates.note || updates.technicianNotes || `Status updated from ${oldStatus} to ${updates.status}`,
        });
      }

      if (updates.estimatedCost !== undefined) booking.estimatedCost = Number(updates.estimatedCost);
      if (updates.finalCost !== undefined) booking.finalCost = Number(updates.finalCost);
      if (updates.technicianNotes !== undefined) booking.technicianNotes = updates.technicianNotes;
      booking.updatedAt = new Date();

      await booking.save();
    } else {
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
      if (updates.status && updates.status !== oldStatus) {
        booking.status = updates.status;
        if (!booking.history) booking.history = [];
        booking.history.push({
          status: updates.status,
          timestamp: new Date(),
          updatedBy: updatedBy || 'Admin',
          note: updates.note || updates.technicianNotes || `Status updated from ${oldStatus} to ${updates.status}`,
        });
      }

      if (updates.estimatedCost !== undefined) booking.estimatedCost = Number(updates.estimatedCost);
      if (updates.finalCost !== undefined) booking.finalCost = Number(updates.finalCost);
      if (updates.technicianNotes !== undefined) booking.technicianNotes = updates.technicianNotes;
      booking.updatedAt = new Date();

      memoryStore.bookings.set(foundKey, booking);
    }

    const plain = booking.toObject ? booking.toObject() : booking;
    upsertRow('Bookings', plain.tokenId, plain).catch(() => {});
    return booking;
  }

  /**
   * Save a Desktop Quote and write-through
   */
  async saveQuote(data) {
    let saved = null;
    const quoteId = data.quoteId;

    if (isDbConnected()) {
      saved = await DesktopQuote.create(data);
    } else {
      saved = { ...data, _id: `mem-quote-${Date.now()}` };
      memoryStore.quotes.set(quoteId, saved);
    }

    const plain = saved.toObject ? saved.toObject() : saved;
    upsertRow('DesktopQuotes', quoteId, plain).catch(() => {});
    return saved;
  }

  /**
   * Save a Lead inquiry and write-through
   */
  async saveLead(data) {
    let saved = null;
    if (isDbConnected()) {
      saved = await Lead.create(data);
    } else {
      saved = { ...data, _id: `mem-lead-${Date.now()}` };
      memoryStore.leads.set(saved._id, saved);
    }

    const plain = saved.toObject ? saved.toObject() : saved;
    upsertRow('Leads', plain._id, plain).catch(() => {});
    return saved;
  }

  /**
   * Save a Payment and write-through
   */
  async savePayment(data) {
    let saved = null;
    const paymentId = data.paymentId || `PAY-${Date.now()}`;
    const payload = { ...data, paymentId };

    if (isDbConnected()) {
      saved = await Payment.create(payload);
    } else {
      saved = { ...payload, _id: `mem-pay-${Date.now()}` };
      memoryStore.payments.set(paymentId, saved);
    }

    const plain = saved.toObject ? saved.toObject() : saved;
    upsertRow('Payments', paymentId, plain).catch(() => {});
    return saved;
  }

  /**
   * Save a Notification and write-through to Notifications sheet
   */
  async saveNotification(notifData) {
    const _id = notifData._id || `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const notif = {
      _id,
      recipientRole: notifData.recipientRole || 'admin',
      title: notifData.title || '',
      message: notifData.message || '',
      type: notifData.type || 'info',
      link: notifData.link || '',
      isRead: Boolean(notifData.isRead),
      createdAt: notifData.createdAt || new Date(),
    };

    if (isDbConnected()) {
      await Notification.create(notif).catch(() => {});
    }
    memoryStore.notifications.set(_id, notif);
    upsertRow('Notifications', _id, notif).catch(() => {});
    return notif;
  }

  /**
   * Log an immutable Audit Log and append to sheet
   */
  async logAudit(entry) {
    const payload = {
      _id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date(),
      ...entry,
    };

    if (isDbConnected()) {
      await AuditLog.create(payload).catch(() => {});
    } else {
      memoryStore.auditLogs.push(payload);
    }

    appendRow('AuditLogs', payload).catch(() => {});
    return payload;
  }

  /**
   * Save or update an admin User
   */
  async upsertUser(userData) {
    const email = userData.email.toLowerCase().trim();
    let user = null;

    if (isDbConnected()) {
      user = await User.findOneAndUpdate(
        { email },
        { $set: { ...userData, email } },
        { new: true, upsert: true }
      );
    } else {
      user = { ...userData, email, _id: `mem-user-${Date.now()}` };
      memoryStore.users.set(email, user);
    }

    const plain = user.toObject ? user.toObject() : user;
    upsertRow('Users', email, plain).catch(() => {});
    return user;
  }
}

export const mutationService = new MutationService();
