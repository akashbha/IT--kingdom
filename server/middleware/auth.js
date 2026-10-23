import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'itk-dev-secret-key-bengaluru-9620969619-supersecret');

// Validate security requirements on startup
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('FATAL: JWT_SECRET is missing or too short (<32 chars) in production environment.');
    process.exit(1);
  }
}

/**
 * Authenticates request using either:
 * 1. Bearer token in Authorization header
 * 2. httpOnly cookie named 'itk_token'
 */
export function authenticateToken(req, res, next) {
  let token = null;

  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.itk_token) {
    token = req.cookies.itk_token;
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Access token is missing' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, error: 'Forbidden: Invalid or expired access token' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Authentication required' });
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Forbidden: Requires one of [${allowedRoles.join(', ')}] role`,
      });
    }

    next();
  };
}
