import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// POST /api/auth/login - Admin login
router.post('/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const admin = store.getAdminAuth();

    if (
      email &&
      password &&
      email.trim().toLowerCase() === admin.email.toLowerCase() &&
      password === admin.passwordHash
    ) {
      return res.json({
        authenticated: true,
        email: admin.email,
        lastUpdated: admin.lastUpdated,
      });
    }

    res.status(401).json({ authenticated: false, error: 'Invalid email or password' });
  } catch (err) {
    res.status(500).json({ error: 'Auth failed' });
  }
});

// GET /api/auth/profile - Get admin profile
router.get('/profile', (_req: Request, res: Response) => {
  try {
    const admin = store.getAdminAuth();
    res.json({
      email: admin.email,
      lastUpdated: admin.lastUpdated,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// POST /api/auth/change-password - Change admin password
router.post('/change-password', (req: Request, res: Response) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const success = store.updateAdminPassword(newPassword);
    res.json({ success, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update password' });
  }
});

export default router;
