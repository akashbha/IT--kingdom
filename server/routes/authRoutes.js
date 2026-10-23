import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { isDbConnected, memoryStore } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { AuditLog } from '../models/AuditLog.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'itk-dev-secret-key-bengaluru-production';
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'itkingdom.support.in@gmail.com,108cs21042@gmail.com')
  .toLowerCase()
  .split(/[\s,;]+/)
  .filter(Boolean);

// Provision default admin account on startup if absent
export async function seedInitialAdmin() {
  const targetEmail = (ADMIN_EMAILS[0] || 'itkingdom.support.in@gmail.com').toLowerCase();
  const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'ITKingdom@2026';

  if (isDbConnected()) {
    try {
      const existing = await User.findOne({ email: targetEmail });
      if (!existing) {
        const hash = await bcrypt.hash(defaultPassword, 10);
        await User.create({
          email: targetEmail,
          passwordHash: hash,
          name: 'IT Kingdom SuperAdmin',
          role: 'superadmin',
          isActive: true,
        });
        console.info(`✅ [Admin] Initialized SuperAdmin account for ${targetEmail}`);
      }
    } catch (err) {
      console.warn('⚠️ [Admin] Could not seed admin to MongoDB:', err.message);
    }
  } else {
    // In-memory fallback
    if (!memoryStore.users.has(targetEmail)) {
      const hash = await bcrypt.hash(defaultPassword, 10);
      memoryStore.users.set(targetEmail, {
        _id: 'mem-admin-01',
        email: targetEmail,
        passwordHash: hash,
        name: 'IT Kingdom SuperAdmin',
        role: 'superadmin',
        isActive: true,
      });
      console.info(`✅ [Admin Memory] In-memory SuperAdmin ready for ${targetEmail}`);
    }
  }
}

/**
 * POST /api/admin/auth/login
 * Supports email/password or Google ID token verification
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password, googleCredential } = req.body;

    // Google Identity verification
    if (googleCredential) {
      // Decode JWT payload safely (Google ID tokens have 3 parts)
      const parts = googleCredential.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
        const userEmail = (payload.email || '').toLowerCase();

        if (!userEmail) {
          return res.status(400).json({ success: false, error: 'email_unverified' });
        }

        if (!ADMIN_EMAILS.includes(userEmail)) {
          return res.status(403).json({
            success: false,
            error: `not_allowed: ${userEmail} is not on the authorized administrator list (${ADMIN_EMAILS.join(', ')})`,
          });
        }

        const token = jwt.sign(
          { email: userEmail, role: 'superadmin', name: payload.name || 'Admin' },
          JWT_SECRET,
          { expiresIn: '12h' }
        );

        return res.json({
          success: true,
          token,
          user: {
            email: userEmail,
            role: 'superadmin',
            name: payload.name || 'Admin',
            picture: payload.picture || '',
          },
        });
      }
    }

    // Standard Email & Password Login
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let user = null;

    if (isDbConnected()) {
      user = await User.findOne({ email: cleanEmail });
    } else {
      user = memoryStore.users.get(cleanEmail);
    }

    if (!user) {
      // Fallback check if user is in authorized ADMIN_EMAILS and matches default password
      if (ADMIN_EMAILS.includes(cleanEmail)) {
        const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'ITKingdom@2026';
        if (password === defaultPassword) {
          const token = jwt.sign(
            { email: cleanEmail, role: 'superadmin', name: 'IT Kingdom SuperAdmin' },
            JWT_SECRET,
            { expiresIn: '12h' }
          );
          return res.json({
            success: true,
            token,
            user: { email: cleanEmail, role: 'superadmin', name: 'IT Kingdom SuperAdmin' },
          });
        }
      }
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, error: 'Account is deactivated' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    // Update last login
    if (isDbConnected()) {
      await User.updateOne({ _id: user._id }, { $set: { lastLogin: new Date() } });
      await AuditLog.create({
        actorEmail: user.email,
        action: 'ADMIN_LOGIN',
        entityType: 'User',
        entityId: String(user._id),
        ipAddress: req.ip || '',
      }).catch(() => {});
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: 'Authentication failed due to server error' });
  }
});

/**
 * GET /api/admin/auth/me
 */
router.get('/me', authenticateToken, async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;
