const { verifyToken } = require('../utils/jwt');

/**
 * Verifies the JWT sent in the Authorization header ("Bearer <token>")
 * and attaches the decoded payload to req.user for downstream handlers.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication token missing or malformed.' });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // { id, role, name, email }
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

/**
 * Role-based access control guard.
 * Usage: authorize('ADMIN'), authorize('ADMIN', 'STORE_OWNER'), etc.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

module.exports = { authenticate, authorize };
