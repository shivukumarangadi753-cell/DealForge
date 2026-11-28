/**
 * DEALFORGE RBAC Middleware
 * Enforces role-based access control on protected routes.
 */

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required.',
        },
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Forbidden: this action requires one of the following roles: [${allowedRoles.join(', ')}]. Current role: "${req.user.role}".`,
        },
      });
    }

    next();
  };
}

module.exports = {
  requireRole,
};
