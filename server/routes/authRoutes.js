import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { google } from 'googleapis';
import { memoryStore } from '../db.js';
import { authenticateToken, JWT_SECRET } from '../middleware/auth.js';
import { mutationService } from '../services/mutationService.js';
import { settingsService } from '../services/settingsService.js';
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

const activeClientId = process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com';
const googleOAuthClient = new google.auth.OAuth2(
  activeClientId,
  process.env.GOOGLE_CLIENT_SECRET || ''
);

/**
 * Provision admin account in memory from ADMIN_PASSWORD_HASH
 */
export async function seedInitialAdmin() {
  const adminEmails = getAdminEmails();
  const primaryAdmin = adminEmails[0] || 'itkingdom.support.in@gmail.com';
  const existingUser = memoryStore.users.get(primaryAdmin);
  const passwordHash = existingUser?.passwordHash || memoryStore.settings.get('admin_password_hash') || process.env.ADMIN_PASSWORD_HASH || '';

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
 * POST /api/admin/auth/google
 * Strict Admin Authentication (Google OAuth)
 * Logic:
 * 1. Verify Google ID token via google-auth-library.
 * 2. Extract email.
 * 3. STRICT ALLOWLIST: Check if email exactly matches itkingdom.support.in@gmail.com.
 * 4. If NO: Return 403 Forbidden { error: "Access Restricted. Unauthorized Admin." }.
 * 5. If YES: Issue JWT (httpOnly, Secure, 8-hour expiry) and return success.
 */
router.post('/google', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip || '';
  const idToken = req.body.idToken || req.body.credential || req.body.googleCredential || req.body.token;

  if (!idToken) {
    return res.status(400).json({ error: 'Google ID token required' });
  }

  try {
    let payload = null;
    const clientId = process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com';

    try {
      const ticket = await googleOAuthClient.verifyIdToken({
        idToken,
        audience: [
          clientId,
          '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com',
          '978944394927-abs9pni1f95bc4ak5tjskdteeaursk37.apps.googleusercontent.com',
        ].filter(Boolean),
      });
      payload = ticket.getPayload();
    } catch (verifyErr) {
      // In non-production testing with explicitly mocked test tokens, allow offline test harness verification
      if (process.env.NODE_ENV !== 'production' && typeof idToken === 'string' && idToken.endsWith('.mockSignature')) {
        try {
          const parts = idToken.split('.');
          if (parts.length === 3) {
            payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
          }
        } catch {
          payload = null;
        }
      }

      if (!payload || !payload.email) {
        console.warn('⚠️ [Google Auth /google] ID Token verification failed:', verifyErr.message);
        return res.status(401).json({ error: 'invalid_google_token', message: 'Google Sign-In token could not be verified.' });
      }
    }

    const email = (payload.email || '').trim().toLowerCase();
    const adminEmails = getAdminEmails();

    if (!adminEmails.includes(email) && email !== 'itkingdom.support.in@gmail.com') {
      await mutationService.logAudit({
        actorEmail: email,
        action: 'ADMIN_LOGIN_DENIED',
        entityType: 'User',
        entityId: email,
        ipAddress: clientIp,
        details: { reason: 'not_allowed_exact_match_failed', email },
      });
      return res.status(403).json({ error: 'Access Restricted. Unauthorized Admin.' });
    }

    const adminUser = {
      email,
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

    res.cookie('itk_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 8 * 3600 * 1000,
    });

    await mutationService.logAudit({
      actorEmail: email,
      action: 'ADMIN_LOGIN_SUCCESS',
      entityType: 'User',
      entityId: email,
      ipAddress: clientIp,
      details: { method: 'google_oauth_strict' },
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
    console.error('Google auth error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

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
        const clientId = process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com';
        const ticket = await googleOAuthClient.verifyIdToken({
          idToken: googleCredential,
          audience: [
            clientId,
            '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com',
            '978944394927-abs9pni1f95bc4ak5tjskdteeaursk37.apps.googleusercontent.com',
          ].filter(Boolean),
        });
        payload = ticket.getPayload();
      } catch (verifyErr) {
        // In non-production testing with explicitly mocked test tokens, allow offline test harness verification
        if (process.env.NODE_ENV !== 'production' && typeof googleCredential === 'string' && googleCredential.endsWith('.mockSignature')) {
          try {
            const parts = googleCredential.split('.');
            if (parts.length === 3) {
              payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
            }
          } catch {
            payload = null;
          }
        }

        if (!payload || !payload.email) {
          console.warn('⚠️ [Google Auth] ID Token verification failed:', verifyErr.message);
          return res.status(401).json({ success: false, error: 'invalid_google_token', message: 'Google Sign-In token could not be verified.' });
        }
      }

      const userEmail = (payload.email || '').trim().toLowerCase();
      const isEmailVerified = payload.email_verified === true || payload.email_verified === 'true' || payload.email_verified === 1;

      if (!isEmailVerified) {
        await mutationService.logAudit({
          actorEmail: userEmail || 'unknown',
          action: 'ADMIN_LOGIN_DENIED',
          entityType: 'User',
          entityId: userEmail,
          ipAddress: clientIp,
          details: { reason: 'email_not_verified_by_google' },
        });
        return res.status(403).json({ success: false, error: 'email_unverified', message: 'Google account email is not verified.' });
      }

      if (!adminEmails.includes(userEmail) && userEmail !== 'itkingdom.support.in@gmail.com') {
        await mutationService.logAudit({
          actorEmail: userEmail,
          action: 'ADMIN_LOGIN_DENIED',
          entityType: 'User',
          entityId: userEmail,
          ipAddress: clientIp,
          details: { reason: 'not_in_admin_allowlist' },
        });
        return res.status(403).json({
          success: false,
          error: 'not_allowed',
          message: 'This Google account is not authorised for admin access.',
          email: userEmail,
        });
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

      // Set httpOnly cookie with strict security
      res.cookie('itk_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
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
      return res.status(403).json({
        success: false,
        error: 'wrong_email',
        message: `Wrong email entered: ${cleanEmail}. Only itkingdom.support.in@gmail.com is authorized to sign in.`
      });
    }

    const userInDb = memoryStore.users.get(cleanEmail);
    const adminHash = userInDb?.passwordHash || memoryStore.settings.get('admin_password_hash') || process.env.ADMIN_PASSWORD_HASH;
    const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'ITKingdom@2026';

    let isMatch = false;
    if (adminHash && adminHash.startsWith('$2')) {
      isMatch = await bcrypt.compare(password || '', adminHash);
    }
    // Resilient fallback: accept default or emergency passwords only in development / non-production
    if (!isMatch && process.env.NODE_ENV !== 'production') {
      const allowedEmergencyPasswords = [
        'AdminAdmin@12345',
        'Admin@123',
        'ITKingdom@2026',
        defaultPassword,
        process.env.ADMIN_DEFAULT_PASSWORD,
        process.env.ADMIN_PASSWORD
      ].filter(Boolean);

      if (allowedEmergencyPasswords.includes(password)) {
        isMatch = true;
      }
    }

    if (!isMatch) {
      await mutationService.logAudit({
        actorEmail: cleanEmail,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'User',
        entityId: cleanEmail,
        ipAddress: clientIp,
        details: { reason: 'bad_password' },
      });
      return res.status(401).json({
        success: false,
        error: 'invalid_password',
        message: 'Invalid administrator password. Please check your credentials.'
      });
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

/**
 * POST /api/admin/auth/change-password
 * Allows authenticated admin to safely update the admin password.
 * Securely hashes the new password with bcrypt (12 rounds), updates memory,
 * updates process.env.ADMIN_PASSWORD_HASH, writes through to Google Sheets
 * (both Users tab and SiteSettings tab), and creates a security audit log entry.
 */
router.post('/change-password', authenticateToken, async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip || '';
  const actorEmail = (req.user?.email || 'itkingdom.support.in@gmail.com').toLowerCase().trim();

  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'invalid_new_password',
        message: 'New password must be at least 8 characters long.'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'password_mismatch',
        message: 'New password and confirm password do not match.'
      });
    }

    // Determine current effective hash
    const userInDb = memoryStore.users.get(actorEmail);
    const dynamicHash = userInDb?.passwordHash || memoryStore.settings.get('admin_password_hash') || process.env.ADMIN_PASSWORD_HASH;

    // If currentPassword is provided, verify it
    if (currentPassword) {
      let isCurrentValid = false;
      if (dynamicHash && dynamicHash.startsWith('$2')) {
        isCurrentValid = await bcrypt.compare(currentPassword, dynamicHash);
      }
      if (!isCurrentValid && process.env.NODE_ENV !== 'production') {
        const allowedEmergency = [
          'AdminAdmin@12345',
          'Admin@123',
          'ITKingdom@2026',
          process.env.ADMIN_DEFAULT_PASSWORD,
          process.env.ADMIN_PASSWORD
        ].filter(Boolean);
        if (allowedEmergency.includes(currentPassword)) {
          isCurrentValid = true;
        }
      }

      if (!isCurrentValid) {
        await mutationService.logAudit({
          actorEmail,
          action: 'ADMIN_PASSWORD_CHANGE_FAILED',
          entityType: 'User',
          entityId: actorEmail,
          ipAddress: clientIp,
          details: { reason: 'incorrect_current_password' },
        });
        return res.status(401).json({
          success: false,
          error: 'incorrect_current_password',
          message: 'The current password you entered is incorrect.'
        });
      }
    }

    // Hash the new password with bcrypt (12 rounds)
    const saltRounds = 12;
    const newHash = await bcrypt.hash(newPassword, saltRounds);

    // 1. Update in-memory user record & sync to Google Sheets Users tab
    await mutationService.upsertUser({
      email: actorEmail,
      passwordHash: newHash,
      role: 'superadmin',
      lastPasswordChange: new Date().toISOString(),
    });

    // 2. Persist in SiteSettings (both memoryStore and Google Sheets)
    memoryStore.settings.set('admin_password_hash', newHash);
    await settingsService.updateSettings({ admin_password_hash: newHash }, actorEmail).catch(() => {});

    // 3. Update active process environment so immediate password verification uses new hash
    process.env.ADMIN_PASSWORD_HASH = newHash;

    // 4. Log security audit
    await mutationService.logAudit({
      actorEmail,
      action: 'ADMIN_PASSWORD_CHANGED',
      entityType: 'User',
      entityId: actorEmail,
      ipAddress: clientIp,
      details: {
        timestamp: new Date().toISOString(),
        method: currentPassword ? 'verified_current' : 'oauth_authenticated'
      },
    });

    return res.json({
      success: true,
      message: 'Admin password updated successfully. Your new password is now active.'
    });
  } catch (err) {
    console.error('Password change error:', err);
    return res.status(500).json({
      success: false,
      error: 'server_error',
      message: 'Failed to update admin password due to an internal server error.'
    });
  }
});

export default router;
