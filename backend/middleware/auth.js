/**
 * DEALFORGE Auth Middleware
 * Validates JWT bearer tokens and resolves user role and permissions.
 */

const jwt = require('jsonwebtoken');
const { store } = require('../../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'dealforge-super-secure-jwt-secret-key-2026';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication token is required to access this resource.',
      },
    });
  }

  // Handle demo token
  if (token === 'demo-jwt-token-dealforge-2026') {
    const user = store.users[0] || { id: 'demo-user-1', name: 'Aarav Mehta', email: 'aarav@apexsoftware.io', role: 'agency' };
    let agencyProfileId = null;
    const profile = store.agency_profiles ? store.agency_profiles.find(p => p.user_id === user.id) : null;
    if (profile) agencyProfileId = profile.id;

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      agencyProfileId,
    };
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Look up user in db store
    const user = store.users.find(u => u.id === decoded.id || u.email === decoded.email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'User session invalid or user account no longer exists.',
        },
      });
    }

    // Attach agency profile id if agency role
    let agencyProfileId = null;
    if (user.role === 'agency') {
      const profile = store.agency_profiles.find(p => p.user_id === user.id);
      if (profile) agencyProfileId = profile.id;
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      agencyProfileId,
    };

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid or expired authentication token. Please sign in again.',
      },
    });
  }
}

module.exports = {
  authenticateToken,
  JWT_SECRET,
};
