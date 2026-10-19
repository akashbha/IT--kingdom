import { Request, Response, NextFunction } from 'express';
import { store } from '../data/store.js';

export interface AuthenticatedRequest extends Request {
  adminUser?: string;
}

export function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'] || req.headers['x-admin-token'];
  if (!authHeader) {
    return res.status(401).json({
      error: 'Authentication required. Missing authorization token.',
    });
  }

  const tokenString = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  const session = store.verifySession(tokenString);

  if (!session) {
    return res.status(401).json({
      error: 'Invalid or expired administrator session. Please sign in again.',
    });
  }

  req.adminUser = session.email;
  next();
}

export function optionalAdminAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'] || req.headers['x-admin-token'];
  if (authHeader) {
    const tokenString = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    const session = store.verifySession(tokenString);
    if (session) {
      req.adminUser = session.email;
    }
  }
  next();
}
