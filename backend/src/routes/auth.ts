import { Router, Response } from 'express';
import { store } from '../data/store.js';
import { requireAdminAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/login - Admin login
router.post('/login', (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ authenticated: false, error: 'Email and password are required' });
    }

    const isValid = store.verifyAdminCredentials(email, password);

    if (isValid) {
      const session = store.createSession(email.trim().toLowerCase());
      return res.json({
        authenticated: true,
        token: session.token,
        email: session.email,
        expiresAt: session.expiresAt,
        message: 'Administrator session authenticated successfully.',
      });
    }

    res.status(401).json({ authenticated: false, error: 'Invalid administrator credentials' });
  } catch (err: any) {
    res.status(500).json({ error: 'Auth failed', details: err?.message });
  }
});

// GET /api/auth/session - Verify active session
router.get('/session', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({
    authenticated: true,
    email: req.adminUser,
    timestamp: new Date().toISOString(),
  });
});

// POST /api/auth/logout - Invalidate session
router.post('/logout', (req: AuthenticatedRequest, res: Response) => {
  const authHeader = req.headers['authorization'] || req.headers['x-admin-token'];
  if (authHeader) {
    const tokenString = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    store.invalidateSession(tokenString);
  }
  res.json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/profile - Get admin profile
router.get('/profile', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const admin = store.getAdminAuth();
    res.json({
      email: admin.email,
      lastUpdated: admin.lastUpdated,
      currentUser: req.adminUser,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// POST /api/auth/change-password - Change admin password (protected)
router.post('/change-password', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const success = store.updateAdminPassword(newPassword, req.adminUser || 'Admin');
    res.json({ success, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update password' });
  }
});

export default router;
