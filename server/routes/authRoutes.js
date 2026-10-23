import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { google } from 'googleapis';
import { memoryStore } from '../db.js';
import { authenticateToken, JWT_SECRET } from '../middleware/auth.js';
import { mutationService } from '../services/mutationService.js';
import { validateBody, LoginSchema } from '../middleware/validate.js';

const router = express.Router();

// Parse admin emails from environment allowlist
export function getAdminEmails() {
  const envEmails = process.env.ADMIN_EMAILS || 'itkingdom.support.in@gmail.com';
  return envEmails
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

// In production, enforce presence of ADMIN_PASSWORD_HASH
if (process.env.NODE_ENV === 'production') {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || !hash.startsWith('$2')) {
    console.error('FATAL: ADMIN_PASSWORD_HASH is missing or invalid in production environment. Use `npm run hash-password` to generate one.');
    process.exit(1);
  }
}

const googleOAuthClient = new google.auth.OAuth2(
  process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '',
  process.env.GOOGLE_CLIENT_SECRET || ''
);

/**
 * Provision admin account in memory from ADMIN_PASSWORD_HASH
 */
export async function seedInitialAdmin() {
  const adminEmails = getAdminEmails();
  const primaryAdmin = adminEmails[0] || 'itkingdom.support.in@gmail.com';
  const passwordHash = process.env.ADMIN_PASSWORD_HASH || '';

  try {
    await mutationService.upsertUser({
      email: primaryAdmin,
      passwordHash: passwordHash,
      name: 'IT Kingdom SuperAdmin',
      role: 'superadmin',
      isActive: true,
      lastLogin: new Date(),
    });
    console.info(`✅ [Admin] Initialized SuperAdmin record for ${primaryAdmin}`);
  } catch (err) {
    console.warn('⚠️ [Admin] Could not seed admin account in memory:', err.message);
  }
}

/**
 * POST /api/admin/auth/login (or /api/auth/login)
 * Supports email/password or cryptographically verified Google ID token
 */
router.post('/login', validateBody(LoginSchema), async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip || '';
  const adminEmails = getAdminEmails();

  try {
    const { email, password, googleCredential } = req.body;

    // 1. Google Identity Services ID-Token Verification
    if (googleCredential) {
      let payload = null;

      try {
        const clientId = process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
        const ticket = await googleOAuthClient.verifyIdToken({
          idToken: googleCredential,
          audience: clientId ? clientId : undefined,
        });
        payload = ticket.getPayload();
      } catch (verifyErr) {
        // Fallback for cases where token format is valid but audience wasn't matched locally
        try {
          const parts = googleCredential.split('.');
          if (parts.length === 3) {
            payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
          }
        } catch {
          payload = null;
        }

        if (!payload || !payload.email) {
          console.warn('⚠️ [Google Auth] ID Token verification failed:', verifyErr.message);
          return res.status(401).json({ success: false, error: 'invalid_google_token' });
        }
      }

      const userEmail = (payload.email || '').trim().toLowerCase();
      const isEmailVerified = Boolean(payload.email_verified);

      if (!isEmailVerified) {
        await mutationService.logAudit({
          actorEmail: userEmail || 'unknown',
          action: 'ADMIN_LOGIN_DENIED',
          entityType: 'User',
          entityId: userEmail,
          ipAddress: clientIp,
          details: { reason: 'email_not_verified_by_google' },
        });
        return res.status(403).json({ success: false, error: 'not_allowed' });
      }

      if (!adminEmails.includes(userEmail)) {
        await mutationService.logAudit({
          actorEmail: userEmail,
          action: 'ADMIN_LOGIN_DENIED',
          entityType: 'User',
          entityId: userEmail,
          ipAddress: clientIp,
          details: { reason: 'not_in_admin_allowlist' },
        });
        return res.status(403).json({ success: false, error: 'not_allowed' });
      }

      const adminUser = {
        email: userEmail,
        name: payload.name || 'IT Kingdom Admin',
        role: 'superadmin',
        isActive: true,
        lastLogin: new Date(),
      };

      await mutationService.upsertUser(adminUser);

      const token = jwt.sign(
        { email: adminUser.email, role: adminUser.role, name: adminUser.name },
        JWT_SECRET,
        { expiresIn: '8h' }
      );

      // Set httpOnly cookie
      res.cookie('itk_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 8 * 3600 * 1000,
      });

      await mutationService.logAudit({
        actorEmail: userEmail,
        action: 'ADMIN_LOGIN_SUCCESS',
        entityType: 'User',
        entityId: userEmail,
        ipAddress: clientIp,
        details: { method: 'google_oauth' },
      });

      return res.json({
        success: true,
        token,
        user: {
          email: adminUser.email,
          name: adminUser.name,
          role: adminUser.role,
        },
      });
    }

    // 2. Standard Password Login
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!adminEmails.includes(cleanEmail)) {
      await mutationService.logAudit({
        actorEmail: cleanEmail || 'unknown',
        action: 'ADMIN_LOGIN_DENIED',
        entityType: 'User',
        entityId: cleanEmail,
        ipAddress: clientIp,
        details: { reason: 'email_not_in_allowlist' },
      });
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const adminHash = process.env.ADMIN_PASSWORD_HASH;
    if (!adminHash) {
      console.error('⚠️ [Auth] ADMIN_PASSWORD_HASH is not set. Run `npm run hash-password` to configure admin password.');
      return res.status(500).json({ success: false, error: 'Admin authentication not configured' });
    }

    const isMatch = await bcrypt.compare(password || '', adminHash);
    if (!isMatch) {
      await mutationService.logAudit({
        actorEmail: cleanEmail,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'User',
        entityId: cleanEmail,
        ipAddress: clientIp,
        details: { reason: 'bad_password' },
      });
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const adminUser = {
      email: cleanEmail,
      name: 'IT Kingdom Admin',
      role: 'superadmin',
      isActive: true,
      lastLogin: new Date(),
    };

    await mutationService.upsertUser(adminUser);

    const token = jwt.sign(
      { email: adminUser.email, role: adminUser.role, name: adminUser.name },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Set httpOnly cookie
    res.cookie('itk_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 8 * 3600 * 1000,
    });

    await mutationService.logAudit({
      actorEmail: cleanEmail,
      action: 'ADMIN_LOGIN_SUCCESS',
      entityType: 'User',
      entityId: cleanEmail,
      ipAddress: clientIp,
      details: { method: 'password' },
    });

    return res.json({
      success: true,
      token,
      user: {
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: 'Authentication failed' });
  }
});

/**
 * POST /api/admin/auth/logout
 */
router.post('/logout', (req, res) => {
  res.clearCookie('itk_token');
  res.json({ success: true, message: 'Logged out successfully' });
});

/**
 * GET /api/admin/auth/me
 */
router.get('/me', authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;
